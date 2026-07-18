import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Problem from '../models/Problem';

dotenv.config();

const problems = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    testCases: [
      { input: '[2,7,11,15]\n9', output: '[0,1]', hidden: false },
      { input: '[3,2,4]\n6', output: '[1,2]', hidden: false },
      { input: '[3,3]\n6', output: '[0,1]', hidden: true },
      { input: '[1,2,3,4,5]\n9', output: '[3,4]', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'HashMap',
    starterCode: {
      javascript: 'function twoSum(nums, target) {\n  // Write your solution\n}',
      python: 'def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your solution\n    pass',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution\n    }\n}',
    },
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid. An input string is valid if: open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.',
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses characters only.'],
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    testCases: [
      { input: '()', output: 'true', hidden: false },
      { input: '()[]{}"', output: 'true', hidden: false },
      { input: '(]', output: 'false', hidden: true },
      { input: '([)]', output: 'false', hidden: true },
      { input: '{[]}', output: 'true', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'Strings',
    starterCode: {
      javascript: 'function isValid(s) {\n  // Write your solution\n}',
      python: 'def is_valid(s: str) -> bool:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    description: 'Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: '[4,-1,2,1] has the largest sum = 6.' },
      { input: 'nums = [1]', output: '1' },
    ],
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', hidden: false },
      { input: '[1]', output: '1', hidden: false },
      { input: '[5,4,-1,7,8]', output: '23', hidden: true },
      { input: '[-1]', output: '-1', hidden: true },
    ],
    difficulty: 'Medium',
    topic: 'DP',
    starterCode: {
      javascript: 'function maxSubArray(nums) {\n  // Write your solution\n}',
      python: 'def max_sub_array(nums: list[int]) -> int:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Binary Search',
    slug: 'binary-search',
    description: 'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return -1.',
    constraints: ['1 <= nums.length <= 10^4', '-10^4 < nums[i], target < 10^4', 'All the integers in nums are unique.', 'nums is sorted in ascending order.'],
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1' },
    ],
    testCases: [
      { input: '[-1,0,3,5,9,12]\n9', output: '4', hidden: false },
      { input: '[-1,0,3,5,9,12]\n2', output: '-1', hidden: false },
      { input: '[5]\n5', output: '0', hidden: true },
      { input: '[5]\n1', output: '-1', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'Binary Search',
    starterCode: {
      javascript: 'function search(nums, target) {\n  // Write your solution\n}',
      python: 'def search(nums: list[int], target: int) -> int:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Longest Common Prefix',
    slug: 'longest-common-prefix',
    description: 'Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string `""`.',
    constraints: ['1 <= strs.length <= 200', '0 <= strs[i].length <= 200', 'strs[i] consists of only lowercase English letters.'],
    examples: [
      { input: 'strs = ["flower","flow","flight"]', output: '"fl"' },
      { input: 'strs = ["dog","racecar","car"]', output: '""', explanation: 'There is no common prefix among the input strings.' },
    ],
    testCases: [
      { input: '["flower","flow","flight"]', output: 'fl', hidden: false },
      { input: '["dog","racecar","car"]', output: '', hidden: false },
      { input: '["ab","a"]', output: 'a', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'Strings',
    starterCode: {
      javascript: 'function longestCommonPrefix(strs) {\n  // Write your solution\n}',
      python: 'def longest_common_prefix(strs: list[str]) -> str:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Merge Two Sorted Lists',
    slug: 'merge-two-sorted-lists',
    description: 'You are given the heads of two sorted linked lists `list1` and `list2`. Merge the two lists in a one sorted list. The list should be made by splicing together the nodes of the first two lists. Return the head of the merged linked list.',
    constraints: ['The number of nodes in both lists is in the range [0, 50].', '-100 <= Node.val <= 100', 'Both list1 and list2 are sorted in non-decreasing order.'],
    examples: [
      { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' },
      { input: 'list1 = [], list2 = []', output: '[]' },
    ],
    testCases: [
      { input: '[1,2,4]\n[1,3,4]', output: '[1,1,2,3,4,4]', hidden: false },
      { input: '[]\n[]', output: '[]', hidden: false },
      { input: '[]\n[0]', output: '[0]', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'Linked List',
    starterCode: {
      javascript: '// Definition for singly-linked list.\nfunction ListNode(val, next) { this.val = (val===undefined ? 0 : val); this.next = (next===undefined ? null : next); }\nfunction mergeTwoLists(list1, list2) {\n  // Write your solution\n}',
      python: 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef merge_two_lists(list1, list2):\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    description: 'You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    constraints: ['1 <= n <= 45'],
    examples: [
      { input: 'n = 2', output: '2', explanation: 'There are two ways to climb to the top: 1+1, 2.' },
      { input: 'n = 3', output: '3', explanation: '1+1+1, 1+2, 2+1.' },
    ],
    testCases: [
      { input: '2', output: '2', hidden: false },
      { input: '3', output: '3', hidden: false },
      { input: '10', output: '89', hidden: true },
      { input: '45', output: '1836311903', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'DP',
    starterCode: {
      javascript: 'function climbStairs(n) {\n  // Write your solution\n}',
      python: 'def climb_stairs(n: int) -> int:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    slug: 'best-time-to-buy-and-sell-stock',
    description: 'You are given an array `prices` where `prices[i]` is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    examples: [
      { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy on day 2 (price=1) and sell on day 5 (price=6), profit = 6-1 = 5.' },
      { input: 'prices = [7,6,4,3,1]', output: '0' },
    ],
    testCases: [
      { input: '[7,1,5,3,6,4]', output: '5', hidden: false },
      { input: '[7,6,4,3,1]', output: '0', hidden: false },
      { input: '[1,2]', output: '1', hidden: true },
    ],
    difficulty: 'Easy',
    topic: 'Arrays',
    starterCode: {
      javascript: 'function maxProfit(prices) {\n  // Write your solution\n}',
      python: 'def max_profit(prices: list[int]) -> int:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Number of Islands',
    slug: 'number-of-islands',
    description: 'Given an m x n 2D binary grid `grid` which represents a map of \'1\'s (land) and \'0\'s (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
    constraints: ['m == grid.length', 'n == grid[i].length', '1 <= m, n <= 300'],
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: '1' },
      { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: '3' },
    ],
    testCases: [
      { input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: '1', hidden: false },
      { input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: '3', hidden: false },
      { input: '[["1"]]', output: '1', hidden: true },
    ],
    difficulty: 'Medium',
    topic: 'Graphs',
    starterCode: {
      javascript: 'function numIslands(grid) {\n  // Write your solution\n}',
      python: 'def num_islands(grid: list[list[str]]) -> int:\n    # Write your solution\n    pass',
    },
  },
  {
    title: 'Coin Change',
    slug: 'coin-change',
    description: 'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.',
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    examples: [
      { input: 'coins = [1,5,11,25], amount = 30', output: '2', explanation: '5 + 25 = 30, using 2 coins.' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    testCases: [
      { input: '[1,5,11,25]\n30', output: '2', hidden: false },
      { input: '[2]\n3', output: '-1', hidden: false },
      { input: '[1]\n0', output: '0', hidden: true },
      { input: '[1,2,5]\n11', output: '3', hidden: true },
    ],
    difficulty: 'Medium',
    topic: 'DP',
    starterCode: {
      javascript: 'function coinChange(coins, amount) {\n  // Write your solution\n}',
      python: 'def coin_change(coins: list[int], amount: int) -> int:\n    # Write your solution\n    pass',
    },
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log('Connected to MongoDB');

    await Problem.deleteMany({});
    console.log('Cleared existing problems');

    await Problem.insertMany(problems as any[]);
    console.log(`✅ Seeded ${problems.length} problems!`);

    mongoose.disconnect();
  } catch (error) {
    console.error('Seed error:', error);
    mongoose.disconnect();
  }
};

seedDatabase();
