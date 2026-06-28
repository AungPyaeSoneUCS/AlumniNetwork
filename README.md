# UCSH Alumni Network

The UCSH Alumni Network is a comprehensive full-stack platform designed to connect graduates of the University of Computer Studies, Hinthada. It provides a centralized space for alumni to network, share job opportunities, and maintain lifelong connections with the university community.

## 🚀 Key Features

* **Secure Authentication:** Multi-factor authentication using OTP and integrated Google login.
* **Alumni Directory:** Advanced filtering and search capabilities (powered by Atlas Search) to find peers by batch, major, or career field.
* **Mentorship & Job Board:** Dedicated sections for sharing industry opportunities and academic mentorship.
* **Responsive Design:** Fully optimized for mobile, tablet, and desktop devices.
* **Dual-Language Support:** Interface support for both English and Myanmar.
* **Customization:** Integrated Day/Night mode for user preference.

## 🛠 Tech Stack

* **Frontend:** React, Next.js, React Native (Mobile)
* **Backend:** Node.js
* **Database:** MongoDB, Supabase
* **Cloud Services:** Firebase (Authentication/Storage)

---

## 📋 User Guide

### How to Register (Alumni)

1. Navigate to the **Register** page on the web portal or mobile app.
2. Provide your student registration details from UCSH.
3. Enter your email address and verify it through the OTP sent to your inbox.
4. Once verified, set your password and complete your profile information.

### How to Login

1. On the Login screen, choose your preferred method: **Email/Password** or **Sign in with Google**.
2. If using Email/Password, enter your credentials. If you have enabled 2FA, you will be prompted to enter the code sent to your registered device.

---

## 🛡 Admin Guide

### Admin Registration & Login

The Admin portal is restricted to authorized university faculty and department leads.

1. **Access:** Admin accounts are provisioned directly by the system super-administrator.
2. **Login:** Use the dedicated `/admin-login` route.
3. **Role-Based Access:** Upon login, the admin dashboard unlocks administrative privileges, allowing for:
* **User Management:** Approving or suspending alumni accounts.
* **Content Moderation:** Monitoring job board posts and community discussions.
* **Analytics:** Viewing engagement metrics and directory activity.



---

## 💻 Installation & Setup

To run this project locally, ensure you have Node.js installed and follow these steps:

1. **Clone the repository:**
```bash
git clone https://github.com/AungPyaeSoneUCS/AlumniNetwork.git
cd AlumniNetwork

```


2. **Install dependencies:**
```bash
npm install

```


3. **Environment Variables:** Create a `.env` file in the root directory and add your Supabase, Firebase, and MongoDB configuration keys.
4. **Start the development server:**
```bash
npm run dev

---

## 📬 Contact

For technical issues or feature requests, please reach out via the alumni portal contact form or the project GitHub issues page.
