/**
 * SAMPLE data in exactly the shape the database returns from issue_transcript().
 * Used to preview/test the PDF before any real transcript is issued. The numbers come from a real
 * Word-document transcript and were checked: every GPA, total points (340), total units (78) and
 * CGPA (4.36) match.
 *
 * `letterhead: null` on purpose: it shows the hardcoded LETTERHEAD_FALLBACK being used.
 * Delete this file once you no longer need the preview.
 */
import type { IssuedTranscript } from "./transcriptTypes";

export const SAMPLE_ISSUED: IssuedTranscript = {
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "K7QM-4XD9-2BTR",
  "issued_at": "2026-06-05T10:00:00+01:00",
  "snapshot": {
    "letterhead": null,
    "student": {
      "name": "EREGE NELSON IKECHUKWU",
      "reg_number": "20231370223",
      "department": "Mechatronics Engineering",
      "admission_year": 2023
    },
    "terms": [
      {
        "session": "2023/2024",
        "semester": "Harmattan",
        "courses": [
          {
            "code": "BIO 101",
            "title": "GENERAL BIOLOGY",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "GST 111",
            "title": "COMMUNICATION IN ENGLISH",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "MCE 101",
            "title": "INTRODUCTION TO MECHATRONICS ENGINEERING",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "PHY 107",
            "title": "GENERAL PHYSICS PRACTICAL 1",
            "unit": 1,
            "grade": "C"
          },
          {
            "code": "MTH 101",
            "title": "ELEMENTARY MATHEMATICS 1",
            "unit": 1,
            "grade": "A"
          },
          {
            "code": "MTH 103",
            "title": "ELEMENTARY MATHEMTICS 111",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "PHY 101",
            "title": "GENERAL PHYSICS 1",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "CHM 101",
            "title": "GENERAL CHEMISTRY 1",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "CHM 107",
            "title": "GENERAL CHEMISTRY PRACTICAL 1",
            "unit": 1,
            "grade": "A"
          },
          {
            "code": "BIO 107",
            "title": "GENERAL BIOLOGY PRACTICAL",
            "unit": 1,
            "grade": "A"
          }
        ],
        "units": 16,
        "gpa": 4.38
      },
      {
        "session": "2023/2024",
        "semester": "Rain",
        "courses": [
          {
            "code": "EGL 102",
            "title": "ENGLISH STUDIES",
            "unit": 1,
            "grade": "B"
          },
          {
            "code": "GET 102",
            "title": "CAD MODELLING",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "IGB 102",
            "title": "IGBO LANGUAGE",
            "unit": 1,
            "grade": "A"
          },
          {
            "code": "MTH 102",
            "title": "ELEMENTARY MATHEMATICS 11",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "PHY 102",
            "title": "GENERAL PHYSICS 11",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "PHY 108",
            "title": "GENERAL PHYSICS PRACTICAL 11",
            "unit": 1,
            "grade": "C"
          },
          {
            "code": "STA 112",
            "title": "STATISTICS",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "CHM 102",
            "title": "GENERAL CHEMISTRY 11",
            "unit": 2,
            "grade": "A"
          }
        ],
        "units": 14,
        "gpa": 4.5
      },
      {
        "session": "2024/2025",
        "semester": "Harmattan",
        "courses": [
          {
            "code": "ENT 211",
            "title": "ENTREPRENEURSHIP STUDIES",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "FUTO-TEL 201",
            "title": null,
            "unit": 1,
            "grade": "C"
          },
          {
            "code": "GET 201",
            "title": "APPLIED ELECTRICITY",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "GET 205",
            "title": "ENGINEERING FLUID MECHANICS",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "GET 207",
            "title": "ENGINEERING MECHANICS",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "GET 209",
            "title": "ENGINEERING MATHEMATICS",
            "unit": 3,
            "grade": "D"
          },
          {
            "code": "GET 203",
            "title": "ENGINEERING MODELLING 11",
            "unit": 2,
            "grade": "B"
          }
        ],
        "units": 17,
        "gpa": 4.24
      },
      {
        "session": "2024/2025",
        "semester": "Rain",
        "courses": [
          {
            "code": "ELE 214",
            "title": null,
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "GET 202",
            "title": "ENGINEERING MATERIALS",
            "unit": 2,
            "grade": "B"
          },
          {
            "code": "GET 204",
            "title": "WORKSHOP PRACTICE",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "GET 208",
            "title": "ENGINEERING STRENGTH OF MATERIALS",
            "unit": 3,
            "grade": "B"
          },
          {
            "code": "GET 206",
            "title": "THERMODYNAMICS",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "GET 210",
            "title": "ENGINEERING MATHEMATICS 11",
            "unit": 3,
            "grade": "B"
          },
          {
            "code": "ILS 212",
            "title": "INFORMATION LITERACY SKILLS",
            "unit": 1,
            "grade": "A"
          },
          {
            "code": "MCE 202",
            "title": "MODELLING OF PHYSICAL SYSTEMS",
            "unit": 2,
            "grade": "B"
          }
        ],
        "units": 18,
        "gpa": 4.44
      },
      {
        "session": "2025/2026",
        "semester": "Harmattan",
        "courses": [
          {
            "code": "CPE 301",
            "title": "COMPUTER ARCHITECTURE",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "GET 301",
            "title": "ENGINEERING MATHEMATICS 111",
            "unit": 3,
            "grade": "B"
          },
          {
            "code": "GET 305",
            "title": "ENGINEERING STATISTICS",
            "unit": 3,
            "grade": "A"
          },
          {
            "code": "GET 317",
            "title": "ENGINEERING ECONOMY",
            "unit": 2,
            "grade": "A"
          },
          {
            "code": "HUM 301",
            "title": "SCIENCE, TECHNOLOGY & SOCIETY",
            "unit": 1,
            "grade": "B"
          },
          {
            "code": "TEL 303",
            "title": "ELECTRIC CIRCUIT THEORY",
            "unit": 2,
            "grade": "D"
          }
        ],
        "units": 13,
        "gpa": 4.23
      }
    ],
    "cgpa": 4.36,
    "total_units": 78,
    "total_points": 340
  }
};
