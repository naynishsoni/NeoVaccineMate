const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const router = express.Router();
const origin = 'https://neovaccinemate.vercel.app';
const authURL = 'https://ep-still-haze-brfhtl8i.neonauth.c-6.ap-southeast-1.aws.neon.tech/neo/auth';
const key = process.env.MEMBER_SIGNING_KEY;
const cookie = '__Host-member';
let db;
async function records() {
  if (!db) db = mongoose.createConnection(process.env.MEMBER_DATABASE_URL, {serverSelectionTimeoutMS: 8000}).asPromise();
  try { return (await db).db.collection('visits'); }
  catch (err) { db = null; throw err; }
}
const today = () => new Date(Date.now()+19800000).toISOString().slice(0,10);
router.get('/cron/reminders', async (req,res) => {
  if (!process.env.CRON_SECRET || req.get('Authorization') !== 'Bearer ' + process.env.CRON_SECRET) return res.sendStatus(401);
  try {
    const collection = await records();
    await collection.updateMany({date:{$lte:today()},done:false,reminded:{$ne:true}},{$set:{reminded:true}});
    res.sendStatus(204);
  } catch { res.sendStatus(503); }
});
router.post('/member', express.json({limit:'3kb'}), async (req,res) => {
  res.set('Cache-Control','no-store');
  const fail=(error,status=400)=>res.status(status).json({error});
  if (req.get('origin') !== origin || !req.is('application/json')) return fail('Invalid origin.',403);
  if (!key) return fail('Account service unavailable.',503);
  const {action}=req.body;
  const options={secure:true,httpOnly:true,sameSite:'lax',path:'/'};
  try {
    if (action==='logout') return res.clearCookie(cookie,options).json({signedIn:false});
    let uid;
    if (action==='send'||action==='verify') {
      const email=String(req.body.email||'').trim().toLowerCase();
      const otp=String(req.body.otp||'');
      const send=action==='send';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||(!send&&!/^\d{6}$/.test(otp))) return fail('Check the email and code.');
      const r=await fetch(authURL+(send?'/email-otp/send-verification-otp':'/sign-in/email-otp'),{
        method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
        body:JSON.stringify(send?{email,type:'sign-in'}:{email,otp}),signal:AbortSignal.timeout(16000)});
      if(!r.ok) return fail(r.status===429?'Please wait before retrying.':send?'Unable to send a code.':'Invalid or expired code.');
      if(send) return res.json({sent:true});
      const {user}=await r.json();
      if(!user?.emailVerified||!user.id||user.email.toLowerCase()!==email) return fail('Email verification failed.',403);
      uid=user.id;
      res.cookie(cookie,jwt.sign({sub:uid},key,{expiresIn:'1d',audience:'neo'}),{...options,maxAge:86400000});
    } else {
      try {
        const token=(req.headers.cookie||'').split('; ').find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
        uid=jwt.verify(token,key,{algorithms:['HS256'],audience:'neo'}).sub;
      } catch {return res.status(action==='load'?200:401).json({signedIn:false});}
    }
    if(!uid) return fail('Sign in again.',401);
    const collection=await records();
    if(action==='save'){
      const {child,date,visit}=req.body;
      if(!['Child A','Child B','Child C'].includes(child)||!['Routine visit','Vaccination visit','Follow-up'].includes(visit)||
        typeof date!=='string'||!/^20\d\d-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)
        return fail('Choose a valid visit and date.');
      if(await collection.countDocuments({uid},{limit:30})>=30) return fail('The demo allows 30 visits per account.');
      await collection.insertOne({uid,child,visit,date,done:false,reminded:date<=today()});
    } else if(action==='clear'||action==='finish'){
      if(!/^[a-f0-9]{24}$/.test(req.body.id)) return fail('Invalid record.');
      const filter={_id:new mongoose.Types.ObjectId(req.body.id),uid};
      if(action==='finish') await collection.updateOne(filter,{$set:{done:true}});
      else await collection.deleteOne(filter);
    } else if(!['load','verify'].includes(action)) return fail('Invalid action.');
    const visits=await collection.find({uid},{projection:{uid:0}}).sort({date:1}).limit(30).toArray();
    return res.json({signedIn:true,state:{visits,today:today()}});
  } catch {return fail('Service temporarily unavailable. Please retry.',503);}
});
module.exports=router;
