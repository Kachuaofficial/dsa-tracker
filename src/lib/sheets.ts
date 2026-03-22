export type SheetProblem = {
  name: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  note: string;
};

export const striverSheet: SheetProblem[] = [
  { name: "Set Matrix Zero", topic: "Arrays", difficulty: "Medium", note: "Striver's SDE Sheet" },
  { name: "Pascal's Triangle", topic: "Arrays", difficulty: "Easy", note: "Striver's SDE Sheet" },
  { name: "Next Permutation", topic: "Arrays", difficulty: "Medium", note: "Striver's SDE Sheet" },
  { name: "Kadane's Algorithm", topic: "Arrays", difficulty: "Medium", note: "Striver's SDE Sheet" },
  { name: "Sort an array of 0's 1's 2's", topic: "Arrays", difficulty: "Medium", note: "Striver's SDE Sheet" },
  { name: "Stock buy and Sell", topic: "Arrays", difficulty: "Easy", note: "Striver's SDE Sheet" },
];

export const apnaCollegeSheet: SheetProblem[] = [
  { name: "Reverse the array", topic: "Arrays", difficulty: "Easy", note: "Apna College DSA Sheet" },
  { name: "Find the maximum and minimum element in an array", topic: "Arrays", difficulty: "Easy", note: "Apna College DSA Sheet" },
  { name: "Find the Kth max and min element of an array", topic: "Arrays", difficulty: "Medium", note: "Apna College DSA Sheet" },
  { name: "Given an array which consists of only 0, 1 and 2. Sort the array without using any sorting algo", topic: "Arrays", difficulty: "Medium", note: "Apna College DSA Sheet" },
  { name: "Move all the negative elements to one side of the array", topic: "Arrays", difficulty: "Easy", note: "Apna College DSA Sheet" },
];
