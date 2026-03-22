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

export const googleSheet: SheetProblem[] = [
  { name: "Two Sum", topic: "Arrays & Hashing", difficulty: "Easy", note: "Google Targeted" },
  { name: "Longest Substring Without Repeating Characters", topic: "Sliding Window", difficulty: "Medium", note: "Google Targeted" },
  { name: "Course Schedule", topic: "Graphs", difficulty: "Medium", note: "Google Targeted" },
  { name: "Merge Intervals", topic: "Intervals", difficulty: "Medium", note: "Google Targeted" },
  { name: "Word Search II", topic: "Tries", difficulty: "Hard", note: "Google Targeted" },
];

export const metaSheet: SheetProblem[] = [
  { name: "Valid Palindrome", topic: "Two Pointers", difficulty: "Easy", note: "Meta Targeted" },
  { name: "Binary Tree Right Side View", topic: "Trees", difficulty: "Medium", note: "Meta Targeted" },
  { name: "K Closest Points to Origin", topic: "Heaps", difficulty: "Medium", note: "Meta Targeted" },
  { name: "Subarray Sum Equals K", topic: "Arrays & Hashing", difficulty: "Medium", note: "Meta Targeted" },
  { name: "Alien Dictionary", topic: "Graphs", difficulty: "Hard", note: "Meta Targeted" },
];

export const amazonSheet: SheetProblem[] = [
  { name: "Best Time to Buy and Sell Stock", topic: "Arrays", difficulty: "Easy", note: "Amazon Targeted" },
  { name: "Number of Islands", topic: "Graphs", difficulty: "Medium", note: "Amazon Targeted" },
  { name: "LRU Cache", topic: "Linked Lists", difficulty: "Medium", note: "Amazon Targeted" },
  { name: "Search in Rotated Sorted Array", topic: "Binary Search", difficulty: "Medium", note: "Amazon Targeted" },
  { name: "Trapping Rain Water", topic: "Two Pointers", difficulty: "Hard", note: "Amazon Targeted" },
];
