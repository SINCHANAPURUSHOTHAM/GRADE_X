# Gradex Database Schemas & System Diagrams

This document outlines the relational structures, entities, database indexes, and workflow flows of the Gradex University Grading Management System.

---

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER {
        ObjectId id PK
        string name
        string email UK
        string password
        string role
        date createdAt
        date updatedAt
    }

    DEPARTMENT {
        ObjectId id PK
        string name
        string code UK
        date createdAt
        date updatedAt
    }

    SEMESTER {
        ObjectId id PK
        string name
        number year
        string status
        array gradingRules
        date createdAt
        date updatedAt
    }

    COURSE {
        ObjectId id PK
        string code UK
        string name
        number credits
        ObjectId department FK
        ObjectId semester FK
        ObjectId faculty FK "optional"
        date createdAt
        date updatedAt
    }

    STUDENT {
        ObjectId id PK
        ObjectId user FK
        string rollNumber UK
        ObjectId department FK
        ObjectId currentSemester FK
        array sgpaHistory
        number cgpa
        date createdAt
        date updatedAt
    }

    FACULTY {
        ObjectId id PK
        ObjectId user FK
        string employeeId UK
        ObjectId department FK
        string designation
        date createdAt
        date updatedAt
    }

    ENROLLMENT {
        ObjectId id PK
        ObjectId student FK
        ObjectId course FK
        ObjectId semester FK
        string status
        string finalGrade "optional"
        number gradePoints "optional"
        date createdAt
        date updatedAt
    }

    ATTENDANCE {
        ObjectId id PK
        ObjectId student FK
        ObjectId course FK
        date date
        string status
        string remarks "optional"
        date createdAt
        date updatedAt
    }

    MARK {
        ObjectId id PK
        ObjectId student FK
        ObjectId course FK
        ObjectId semester FK
        string component
        number marksObtained
        number maxMarks
        number weightage
        date createdAt
        date updatedAt
    }

    NOTIFICATION {
        ObjectId id PK
        ObjectId recipient FK "optional"
        string recipientRole
        string title
        string message
        array readBy
        date createdAt
        date updatedAt
    }

    USER ||--o| STUDENT : "extends user"
    USER ||--o| FACULTY : "extends user"
    DEPARTMENT ||--o{ STUDENT : "belongs to"
    DEPARTMENT ||--o{ FACULTY : "belongs to"
    DEPARTMENT ||--o{ COURSE : "owned by"
    SEMESTER ||--o{ COURSE : "assigned in"
    SEMESTER ||--o{ ENROLLMENT : "held in"
    COURSE ||--o{ ENROLLMENT : "enrolled in"
    STUDENT ||--o{ ENROLLMENT : "submits"
    FACULTY ||--o{ COURSE : "instructs"
    STUDENT ||--o{ ATTENDANCE : "marked for"
    COURSE ||--o{ ATTENDANCE : "class logs"
    STUDENT ||--o{ MARK : "evaluated for"
    COURSE ||--o{ MARK : "test logs"
    SEMESTER ||--o{ MARK : "term logs"
    USER ||--o{ NOTIFICATION : "receives"
```

---

## Sequence Diagram: Grade Compilation & Publishing

This diagram traces the sequence of actions when a Faculty submits component evaluations, triggers grade publication, and the system dynamically updates student records.

```mermaid
sequenceDiagram
    autonumber
    actor Faculty as Faculty User
    participant API as Express API
    participant DB as MongoDB Atlas
    participant Calc as Grade Calculator Engine
    actor Student as Student User

    Faculty->>API: POST /api/v1/marks/bulk (submit component score)
    API->>DB: Upsert Marks records
    DB-->>API: Acknowledge write operations
    API-->>Faculty: Return success status

    Faculty->>API: POST /api/v1/marks/publish (finalize grades)
    API->>DB: Fetch Semester Grading Rules
    DB-->>API: Return Grading Scale Config
    API->>DB: Fetch Enrolled Students & Marks in Course
    DB-->>API: Return Marks & Enrollments list
    
    loop For each Student Enrolled
        API->>Calc: calculateGradeAndPoints(weighted_sum, rules)
        Calc-->>API: Return Letter Grade (A+, B) & Points (9, 7)
        API->>DB: Update Enrollment Status to 'Completed' (grade & points)
        
        API->>DB: Fetch Student's completed enrollments in active Semester
        DB-->>API: Returns list of completed courses
        API->>Calc: calculateSGPA(semester_credits_and_points)
        Calc-->>API: Return SGPA value (e.g., 9.15)
        
        API->>DB: Fetch All completed enrollments across history
        DB-->>API: Returns list of all completed courses
        API->>Calc: calculateCGPA(all_completed_courses)
        Calc-->>API: Return CGPA value (e.g., 9.08)
        
        API->>DB: Save Student SGPA History list & Cumulative CGPA
    end
    
    DB-->>API: Complete update operations
    API-->>Faculty: Return "Grades Published Successfully" status
    
    Student->>API: GET /api/v1/students/:id/transcript (download transcript)
    API->>DB: Fetch Student profile details & Completed Enrollments
    DB-->>API: Return Academic Records
    API->>Calc: Compile SGPA/CGPA vectors
    API->>API: Draw Transcript PDF via PDFKit
    API-->>Student: Return File Attachment (PDF download stream)
```
