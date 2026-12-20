# Design and Development of an AI-Assisted Hostel Complaint Management System

**Author:** [Your name]  
**Affiliation:** [Department, college/university, city, country]  
**Corresponding author:** [Email address]

> **Note:** This paper describes the system I developed. It does not report measured accuracy, user-study findings, or improvements in complaint-resolution time. Add results only after carrying out and documenting those evaluations.

## Abstract

In this project, I developed a web application for managing hostel-related complaints. Students can report a problem with its location and an optional photo. An administrator can assign the complaint to a staff member, who can record the resolution. Students can then leave a rating and feedback. The application uses a React frontend, a Flask backend, and a MySQL database. It also suggests a complaint category and priority and can show similar existing reports. These are suggestions for users to review, not decisions made automatically by the system. This paper describes how I designed and implemented the application. I have not measured model accuracy, conducted a user study, or established that the application reduces resolution time, so I make no such claims.

**Keywords:** hostel complaint management; maintenance workflow; text classification; duplicate detection; web application

## 1. Introduction

Hostel residents may report maintenance problems through different channels, making it difficult to keep track of what has been reported and what still needs attention. Hostel administrators also need a way to review complaints and assign them to the appropriate staff member. This project addresses that practical problem with a web application that keeps hostel complaint details and progress in one place.

The application supports three roles: student, administrator, and maintenance staff. A hostel complaint moves from submission to assignment, work in progress, and resolution. The system also suggests a category and priority based on the complaint text and can flag similar reports. People remain responsible for reviewing those suggestions, especially when a problem may be urgent.

The rest of this paper describes the tools and methods used, the main workflow, and the current limitations of the application. It is an implementation report; it does not claim that the system has already been evaluated in a live hostel.

## 2. Background and Related Concepts

Text classification is one way to sort written reports into predefined groups. In this application, the local category classifier uses TF-IDF text features [4] and logistic regression [5]. TF-IDF represents words according to how useful they are in distinguishing one text from another; the vector-space model is an established foundation for this approach [1]. The classifier is fitted when the application starts using a small set of example complaints included in the source code. This is a basic fallback, not a model trained or tested on a representative hostel complaint dataset.

To find reports that may describe the same issue, the application compares complaint text using cosine similarity [6]. It shows a complaint as a possible match when its similarity score is at least 0.60. This value is a setting in the current implementation; it has not been validated as the best threshold.

When configured, the application can also ask a hosted language model to suggest a category and priority in a fixed JSON format. The model family used by the implementation is described in prior work [2], but that publication does not demonstrate how well this application's prompt performs. The suggestions still need to be tested on suitable examples before their reliability can be known.

The application uses a signed JSON Web Token (JWT) after login to identify a user when they access protected API routes [3]. Using JWT does not by itself guarantee that a deployment is secure; configuration and security testing are also important.

## 3. System Requirements and Workflow

### 3.1 User roles

The system has three application roles:

- **Student/resident:** registers or signs in, submits a hostel complaint, views their own complaints, and provides a rating and feedback after resolution.
- **Administrator:** reviews complaints, filters records, assigns a complaint to a staff member, updates complaint information, and views dashboard summaries.
- **Maintenance staff:** views assigned complaints, acknowledges work, and records resolution details with an optional proof photograph.

### 3.2 Complaint lifecycle

A hostel complaint contains a title, description, hostel location, optional photograph, suggested category and priority, status, timestamps, and references to the resident who submitted it and the staff member assigned to it. The workflow statuses are **Pending**, **Assigned**, **In Progress**, and **Resolved**.

The primary workflow is:

1. An authenticated student submits a complaint. The application requires a title, description, and location; a photograph is optional.
2. The system obtains category and priority suggestions and searches existing complaint text for possible duplicates. Similar records are presented as candidates, not automatically merged.
3. The complaint is stored with its initial status. The student can view their own complaint records.
4. An administrator reviews the complaint and assigns it to a staff member. The administrator dashboard summarizes complaint counts by status, category, location, and priority, and the complaint list supports filtering.
5. The assigned staff member acknowledges the complaint, changing its status to **In Progress**, and later records resolution notes and optional proof. The status becomes **Resolved**.
6. After resolution, the student can rate the complaint from 1 to 5 and provide optional feedback. The complaint remains **Resolved**.

### 3.3 Functional and non-functional requirements

The implementation provides role-specific screens and protected API operations, complaint creation and tracking, administrative assignment, staff resolution, optional image uploads, dashboard summaries, and post-resolution feedback. Relevant non-functional goals include a clear workflow, maintainable separation between frontend and backend, and the ability to keep basic text analysis available when the hosted model is not configured. These are design goals, not measured service-level guarantees.

## 4. Methodology and Architecture

I used a design-and-implementation approach for this project. I built the user interface, API, database models, and text-processing features, then documented how they work together. This describes the current software; it does not measure whether it improves hostel complaint resolution time or resident satisfaction.

The architecture has three main parts:

1. **Frontend:** a React application with separate student, administrator, and staff panels. It uses Axios to communicate with the backend.
2. **Backend:** a Python Flask application with routes for login, complaints, administration, and staff tasks. Protected routes check the user's login and, where required, their role.
3. **Database and text analysis:** SQLAlchemy stores user and complaint records in a MySQL relational database. Text suggestions can use a hosted model when configured, or the local classifier and similarity functions.

### 4.1 Authentication and authorization

After a successful login, the API issues an HS256-signed JWT that expires after 24 hours. Protected routes use it to identify the user, and administrator and staff routes also check the user's role. Passwords are stored as bcrypt hashes. The frontend stores the token and includes it in API requests.

### 4.2 Category and priority suggestions

When the hosted-model option is configured, the application sends the complaint title and description to the model API and asks for a category, priority, and short reason in JSON. The allowed categories are Electrical, Plumbing, Wi-Fi/Internet, Furniture, Cleaning, and Other. The allowed priorities are Routine, Needs Attention, and Urgent. The application checks that the returned category and priority are in these lists.

If the hosted option is not configured or does not return a usable result, the application uses its local TF-IDF and logistic-regression classifier for category prediction. Priority is suggested using keyword rules. The local examples are limited, so the results should be treated as initial suggestions. The system does not provide a validated confidence score and cannot guarantee that every safety-critical report will be identified.

### 4.3 Candidate duplicate detection

The system converts the new complaint and existing complaint text into TF-IDF vectors and calculates cosine similarity. It returns up to three existing complaints whose score meets the configured 0.60 threshold. It only flags possible matches; it does not reject or combine complaints automatically.

### 4.4 Data model

The user record contains identity, email, password hash, role, an optional department, and creation time. The complaint record contains report text and location, optional image paths, category, priority, workflow status, student and staff references, resolution notes, optional proof-image path, rating, feedback, and timestamps. The database uses relationships to associate a complaint with its submitting student and assigned staff member.

## 5. Implementation

I implemented the backend in Python with Flask and Flask-SQLAlchemy. The frontend uses React and Vite, with React Router for navigation and Axios for API requests. The administrator dashboard uses Recharts for visualizations. MySQL stores the application data. The frontend and backend are separate, and the API handles JSON data as well as image uploads.

Students can attach an optional image to a complaint, and staff can attach an optional proof image when recording a resolution. The application checks the filename extension and uses a secure filename helper before saving an upload. Complaint and resolution data are stored through SQLAlchemy.

The administrator dashboard shows complaint counts by status, category, location, and priority. Administrators can filter complaints by status, category, priority, and date. Staff can view assigned complaints, filter by date, acknowledge work, and submit resolution details. Students can view their own complaints and leave feedback after a complaint is resolved.

### Table 1. Implemented capabilities and corresponding workflow

| Capability | Primary role | System behavior |
|---|---|---|
| Complaint submission | Student | Stores required report fields and an optional photograph |
| Text suggestions | Student/system | Suggests category and priority through hosted or local analysis |
| Similarity candidates | Student/system | Returns up to three textually similar existing complaints |
| Complaint review and assignment | Administrator | Reviews records and assigns a staff member |
| Work acknowledgement | Staff | Changes an assigned complaint to In Progress |
| Resolution recording | Staff | Stores resolution details and optional proof photograph |
| Rating and feedback | Student | Records a 1–5 rating and optional feedback after resolution |
| Dashboard and filters | Administrator/staff | Summarizes or filters records for operational review |

## 6. Implementation-Level Findings

The implemented routes and data models support the roles and workflow described above. The application also contains the two text-analysis paths and dashboard summaries described in this paper. These statements describe the implementation, not the result of a formal evaluation.

The current draft does not include measured accuracy, precision, recall, F1-score, duplicate-detection quality, response times, user satisfaction, or changes in resolution time. These values cannot be inferred just from the presence of a feature in the code. The local classifier uses a small built-in training set, and the project does not include an independent test set for it.

### 6.1 Evaluation to do next

The following work would be needed to evaluate the application. These are suggested next steps, not completed experiments:

1. **Functional tests:** test registration, login, role-based access, complaint submission, assignment, staff acknowledgement, resolution, and feedback. Record the test cases and their actual outcomes.
2. **Category and priority evaluation:** collect a consented, de-identified sample of representative complaints and obtain labels from at least two qualified reviewers. Compare system suggestions with adjudicated labels. Report accuracy and macro-averaged precision, recall, and F1-score, separately for the hosted and local paths where both are evaluated. Document the model version, prompt, and date for hosted-model experiments.
3. **Duplicate detection evaluation:** create a manually labelled set of complaint pairs indicating whether each pair is a true duplicate. Measure precision, recall, and F1-score across candidate thresholds, including the implemented 0.60 threshold. Split data so that near-identical records do not leak across tuning and test sets.
4. **Performance evaluation:** measure API response times for complaint creation, dashboard queries, and duplicate checks under a documented dataset size and test environment. Report median and 95th-percentile latency rather than unsupported speed claims.
5. **Usability evaluation:** conduct a supervised usability study with voluntary participants from relevant roles. Use a predeclared questionnaire or task-completion protocol, obtain informed consent, and report participant count and limitations.
6. **Operational impact (optional):** compare resolution time and completion rates before and after deployment only if reliable, comparable records are available. Explain confounders and avoid attributing causality to the software without an appropriate study design.

### Table 2. Results to complete after evaluation

| Measure | Dataset or test conditions | Result |
|---|---|---|
| Functional test pass rate | [Number of tests and environment] | [Measured value] |
| Category macro-F1 | [Labelled test-set size; hosted/local path] | [Measured value] |
| Priority macro-F1 | [Labelled test-set size; hosted/local path] | [Measured value] |
| Duplicate detection precision/recall/F1 | [Pair-set size and threshold] | [Measured values] |
| Complaint submission latency (median / p95) | [Load and environment] | [Measured values] |
| Usability result | [Instrument, participant count] | [Measured value] |

Do not fill in the table with estimates. Add measured results only after running the tests or study. If no evaluation has been conducted, describe the submission as a design and implementation report and check that the target venue accepts that type of paper.

## 7. Discussion

The main benefit of the application is that complaint submission, assignment, status updates, resolution details, and student feedback are handled in one workflow. Separate student, administrator, and staff roles make each person's actions clear. The dashboard and filters give administrators ways to review complaints. Similarity and text-classification suggestions may help with sorting, but their usefulness has not yet been measured.

The application does not decide whether a report is a duplicate or assign it automatically. Users make those decisions. Its practical value will depend on the quality of submitted reports, how well the suggestions work, and whether staff keep complaint statuses up to date.

The hosted-model option and local fallback work differently. The hosted option requires network access and sends complaint text to an external service. The local classifier does not make that external request, but it uses only a small set of hand-written examples and may not handle unfamiliar wording or local language well. Before using the hosted option with real complaints, the institution should review what information is sent and approve that use.

## 8. Limitations and Ethical Considerations

The project has several limitations:

- **No evaluation results are reported.** This paper does not show that the system improves classification, usability, or resolution outcomes.
- **Limited local training data.** The fallback classifier is fitted to a small, source-embedded sample. It may be biased toward the examples and language used by its developers.
- **Unvalidated similarity threshold.** The 0.60 cutoff is a configured value and may produce false positives or miss genuine duplicates.
- **Model variability and external dependency.** Hosted-model responses can change and depend on service availability. The implementation's fallback behavior does not make the hosted and local outputs equivalent.
- **Privacy and retention.** Complaint descriptions and photographs can contain personal or sensitive information. Institutions should define access controls, retention periods, deletion procedures, and approved storage locations.
- **Security hardening.** Before production use, review secret management, HTTPS, token storage, upload size and content validation, authorization boundaries, backups, audit logging, and dependency updates. A source-code feature alone is not evidence that these risks have been fully addressed.
- **Context of deployment.** The current workflow is designed for hostel complaints. It has not been evaluated in other hostels or complaint settings.

Automated priority suggestions require particular care. Users must have a way to report urgent issues without relying solely on a model-generated label. Administrators should review urgent reports promptly, and the interface should communicate that the category and priority are suggestions.

## 9. Conclusion and Future Work

In this project, I built a role-based web application for managing hostel complaints. It brings complaint submission and tracking, administrator assignment, staff resolution, resident feedback, and dashboard summaries into one system. It also includes category and priority suggestions and a feature for flagging similar complaints. The application uses a React frontend, a Flask API, and a MySQL database, with hosted and local options for text analysis.

This project describes a working implementation, but it does not yet establish how accurate or effective the system is in practice. The next steps are to test the full workflow, evaluate the text suggestions on representative examples, and gather user feedback with appropriate permission. The local training examples and similarity threshold may also need improvement. Until those evaluations are done, I cannot claim that the application improves efficiency or accuracy.

## Declarations

**Funding:** [State funding or “No external funding was received.” only if accurate.]  
**Conflict of interest:** [Declare any conflicts or state none only if accurate.]  
**Ethics approval:** [Provide approval details if human participants or personal data are used; otherwise state the applicable institutional determination.]  
**Data availability:** [Describe the data and access conditions. Do not publish personal complaint records.]  
**Author contributions:** [Specify each author's actual contribution.]  
**Use of AI tools:** [Follow the target venue's disclosure policy and describe any relevant use accurately.]

## References

1. G. Salton, A. Wong, and C. S. Yang, “A vector space model for automatic indexing,” *Communications of the ACM*, vol. 18, no. 11, pp. 613–620, 1975. doi: [10.1145/361219.361220](https://doi.org/10.1145/361219.361220).
2. AI at Meta, “The Llama 3 Herd of Models,” *arXiv preprint* arXiv:2407.21783, 2024. [https://arxiv.org/abs/2407.21783](https://arxiv.org/abs/2407.21783).
3. M. Jones, J. Bradley, and N. Sakimura, “JSON Web Token (JWT),” RFC 7519, Internet Engineering Task Force, May 2015. [https://www.rfc-editor.org/rfc/rfc7519](https://www.rfc-editor.org/rfc/rfc7519).
4. Scikit-learn developers, “Feature extraction: Text feature extraction,” *scikit-learn User Guide*. [https://scikit-learn.org/stable/modules/feature_extraction.html](https://scikit-learn.org/stable/modules/feature_extraction.html).
5. Scikit-learn developers, “LogisticRegression,” *scikit-learn API Reference*. [https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html).
6. Scikit-learn developers, “cosine_similarity,” *scikit-learn API Reference*. [https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html).
