import pandas as pd
import json
import sys
import os

file_path = sys.argv[1]

try:
    # CSV
    if file_path.endswith(".csv"):
        df = pd.read_csv(file_path)

    # Excel
    elif file_path.endswith(".xlsx") or file_path.endswith(".xls"):
        df = pd.read_excel(file_path)

    # PDF
    elif file_path.endswith(".pdf"):
        import tabula
        df_list = tabula.read_pdf(file_path, pages='all')
        df = df_list[0]

    else:
        print(json.dumps({"error": "Unsupported file format"}))
        sys.exit()

    # Attendance analysis
    low_students = []

    for idx, row in df.iterrows():
        name = row['Name']
        present = row['Present']
        total = row['Total Days']

        percent = (present / total) * 100

        if percent < 60:
            low_students.append({
                "name": name,
                "attendance": round(percent, 2)
            })

    print(json.dumps({
        "success": True,
        "low_attendance_students": low_students
    }))

except Exception as e:
    print(json.dumps({"error": str(e)}))
