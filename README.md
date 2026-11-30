# 🎓 StudentFund – Student Innovation Crowdfunding Platform

StudentFund is a web platform designed to help students bring their innovative ideas to life by connecting them with people willing to support their projects financially.

Many students have creative ideas and prototypes but lack the financial resources to develop them. StudentFund aims to bridge this gap by providing a space where students can showcase their projects, raise funds, connect with supporters, and track their progress.

## ✨ Features

### 👩‍💻 For Project Creators
- Create and submit projects for admin approval.
- Manage project details, funding goals, deadlines, and descriptions.
- Track funds received and project progress.
- Post project updates.
- Interact with contributors through comments and discussions.
- View funding analytics and notifications.

### 💰 For Contributors
- Explore and discover student projects.
- Search and filter projects based on categories.
- Support projects and track contributions.
- View project updates and participate in discussions.
- Receive personalized project recommendations using Machine Learning.
- Submit feedback on supported projects.

### 🛡️ For Administrators
- Review and approve or reject project submissions.
- Monitor platform activity.
- View platform analytics.
- Manage project-related activities and notifications.

## 🤖 Machine Learning

StudentFund includes a Machine Learning-based recommendation system that helps contributors discover projects relevant to their interests.

- **TF-IDF:** Converts project descriptions and relevant text into numerical representations.
- **Cosine Similarity:** Compares textual similarity to recommend relevant projects.

The recommendation service is built using Python, FastAPI and Scikit-learn.

## 🛠️ Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Machine Learning | Python, FastAPI, Pandas, NumPy, Scikit-learn |
| Visualization | Recharts |
| API Communication | REST APIs |
| QR Code | QR-based contribution access |

## 🏗️ Architecture

The platform follows a full-stack architecture:

- **Frontend:** Provides interfaces and dashboards for creators, contributors and administrators.
- **Backend:** Handles authentication, project management, contributions, notifications and API requests.
- **Database:** Stores users, projects, contributions, feedback, updates and other platform data.
- **ML Service:** Generates project recommendations based on textual similarity.

## 📁 Project Structure

```text
Student-Innovation-Crowdfunding/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── context/
│       ├── services/
│       ├── App.jsx
│       └── style.css
│
├── ml-service/
│   ├── main.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## 🌱 Future Improvements

- Integration of a real payment gateway.
- Enhanced recommendation algorithms.
- Improved project verification and transparency.
- More advanced funding and engagement analytics.

## 💡 Our Goal

We built StudentFund with the idea that a lack of funding shouldn't stop a student from exploring an innovative idea. By connecting student innovators with supporters, we hope to make it easier for ideas to grow into meaningful projects.

---

**StudentFund – Supporting ideas, empowering innovation.** 🎓
