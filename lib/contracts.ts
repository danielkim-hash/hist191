
export const ATT_A = "Attendance: >= 95%. You are expected to attend 95% of classes or more. Documented, excused absences do not count against your attendance requirement. However, documented absences must be reported using the online form which is available here: https://forms.gle/CEf651Wohdjn8cC29";
export const ATT_B = "Attendance: >= 85%. You are expected to attend 85% of classes or more. Documented, excused absences do not count against your attendance requirement. However, documented absences must be reported using the online form which is available here: https://forms.gle/CEf651Wohdjn8cC29";
export const ATT_C = "Attendance: >= 75%. You are expected to attend 75% of classes or more. Documented, excused absences do not count against your attendance requirement. However, documented absences must be reported using the online form which is available here: https://forms.gle/CEf651Wohdjn8cC29";

export const PAPER_A = "Object Analysis Papers: For this contract, you are required to write five object analysis papers with a grade of exceptional grade. If the paper clearly follows directions, you may revise the assignment once within one week of receiving feedback. Late work (up to one week past deadline) will be accepted but cannot be revised. Additional information on object analysis papers is available on Canvas.";
export const PAPER_B = "Object Analysis Papers: For this contract, you are required to write five object analysis papers with a grade of satisfactory grade or above. If the paper clearly follows directions, you may revise the assignment once within one week of receiving feedback. Late work (up to one week past deadline) will be accepted but cannot be revised. Additional information on object analysis papers is available on Canvas.";
export const PAPER_C = "Object Analysis Papers: For this contract, you are required to write three object analysis papers with a grade of satisfactory grade or above. If the paper clearly follows directions, you may revise the assignment once within one week of receiving feedback. Late work (up to one week past deadline) will be accepted but cannot be revised. Additional information on object analysis papers is available on Canvas.";

export const EXAM_A = "In Class Exams: You are expected to take two in-class exams: a midterm and a final. Both exams consist of comprehensive essays which address questions pertaining to the lecture and reading material. These essays will task students with explaining historical periods, analyzing objects covered in class, and outlining some of major points from the reading material. A list of potential questions will be provided one week before the tests, and the exam will be a selection from the list. You must purchase a Blue Book (blank test form) from the bookstore before the test and bring it to class. For this contract, you must make a exceptional grade on both exams.";
export const EXAM_B = "In Class Exams: You are expected to take two in-class exams: a midterm and a final. Both exams consist of comprehensive essays which address questions pertaining to the lecture and reading material. These essays will task students with explaining historical periods, analyzing objects covered in class, and outlining some of major points from the reading material. A list of potential questions will be provided one week before the tests, and the exam will be a selection from the list. You must purchase a Blue Book (blank test form) from the bookstore before the test and bring it to class. For this contract, you must make a satisfactory grade or above on both exams.";
export const EXAM_C = "In Class Exams: You are expected to take two in-class exams: a midterm and a final. Both exams consist of comprehensive essays which address questions pertaining to the lecture and reading material. These essays will task students with explaining historical periods, analyzing objects covered in class, and outlining some of major points from the reading material. A list of potential questions will be provided one week before the tests, and the exam will be a selection from the list. You must purchase a Blue Book (blank test form) from the bookstore before the test and bring it to class. For this contract, you must make a satisfactory grade or above on both exams.";

export const CUR_A = "Digital Curation Project: All students are expected to work in groups for the digital curation project. More information is available on the syllabus. For this contract, you must make a exceptional grade on the project.";
export const CUR_B = "Digital Curation Project: All students are expected to work in groups for the digital curation project. More information is available on the syllabus. For this contract, you must make a satisfactory grade or above on the project.";
export const CUR_C = "Digital Curation Project: All students are expected to work in groups for the digital curation project. More information is available on the syllabus. For this contract, you must make a satisfactory grade or above on the project.";

export const EVAL_INTRO = "Exams and the project are evaluated using the following rubric:";
export const EVAL_EXC = "Exceptional: detailed, demonstrates an understanding of the reading and lectures, organized in a clear and logical manner, comprehensive. Exceptional object analysis papers must incorporate an additional peer-reviewed secondary source.";
export const EVAL_SAT = "Satisfactory: may address the major points but lacking in detail, may draw from both history/object readings but miss many points, may have some factual errors or confusion concerning dates.";
export const EVAL_UNS = "Unsatisfactory: may have major grammatical or spelling mistakes, may show only vague understanding of the major points, may only address lectures but not readings or vice versa, many contain major factual inaccuracies.";

export const ACK = "By signing below, I affirm that I understand the requirements for this grading contract. I also understand that use of AI in completion of any assignment will result in failure for this course.";

export type Tier = "A"|"B"|"C";
export type Track = "Paper"|"Bluebook";

export function contractLines(track:Track, tier:Tier): string[] {
  const lines: string[] = [];
  lines.push(tier==="A"?ATT_A:tier==="B"?ATT_B:ATT_C);
  if(track==="Paper"){
    lines.push(tier==="A"?PAPER_A:tier==="B"?PAPER_B:PAPER_C);
  } else {
    lines.push(tier==="A"?EXAM_A:tier==="B"?EXAM_B:EXAM_C);
  }
  lines.push(tier==="A"?CUR_A:tier==="B"?CUR_B:CUR_C);
  // Academic Integrity & AI line retained per user request
  lines.push("Academic Integrity & AI: All submitted prose must be your own original writing. The use of AI to generate assignment prose is not permitted unless explicitly authorized.");
  return lines;
}
