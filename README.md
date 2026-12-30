# NeoVaccineMate

A vaccination tracker for families managing records for multiple children. Parents can keep each child's vaccination history and documents together. Administrators manage the vaccine list and export reports.

> **Repository status** — This repository contains the project overview. The application source code is not included here yet.

## How a family uses it

1. A parent verifies their email with a one-time code and signs in.
2. They add a separate profile for each child.
3. After an appointment, they select the child, record the vaccination and attach proof.
4. At the next visit, they can review that child's history without searching through unrelated documents.

## Application design

| Component | Responsibility |
| --- | --- |
| React and Tailwind CSS | Parent dashboard, child profiles and admin screens |
| Node.js and Express | Account verification, login and record management |
| MongoDB | User accounts, child profiles and vaccine data |
| Nodemailer | Email verification and password reset codes |

## Design decision

A parent account can manage multiple children, so each vaccination record belongs to a specific child. This keeps siblings' histories separate while allowing a parent to use one login.

[More projects by Naynish Soni](https://github.com/naynishsoni/Projects)
