import { Interview } from "@/types/interview"

export const mockInterviewData: Interview = {
_id: 'mock_interview_001',
user: 'user_001',
title: 'DSA Mock Interview',
difficulty: 'hard',
status: 'active',

questions: [
{
_id: 'q1',
title: 'Maximum Subarray',
slug: 'maximum-subarray',
difficulty: 'medium',
type: 'coding',
description:
    'Given an integer array nums, find the contiguous subarray with the largest sum.',

inputFormat: 'Array of integers nums',
outputFormat: 'Return maximum sum (integer)',

constraints: [
    '1 <= nums.length <= 10^5',
    '-10^4 <= nums[i] <= 10^4'
  ],

  examples: [
    {
      input: '[-2,1,-3,4,-1,2,1,-5,4]',
      output: '6',
      explanation: 'Subarray [4,-1,2,1]'
    }
  ],

  testCases: [
    { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6' },
    { input: '[1]', output: '1' },
    { input: '[-1,-2,-3]', output: '-1', isHidden: true }
  ],

  starterCode: {
    cpp: `int maxSubArray(vector<int>& nums) {
// Write your code

}`,
        java: `public int maxSubArray(int[] nums) {
// Write your code
}`,
        python: `def maxSubArray(nums):
pass`,
        javascript: `function maxSubArray(nums) {
}`,
        typescript: `function maxSubArray(nums: number[]): number {
}`
},

  functionSignature: {
    name: 'maxSubArray',
    returnType: 'number',
    params: [{ name: 'nums', type: 'number[]' }]
  }
},

{
  _id: 'q2',
  title: 'Graph vs Tree',
  slug: 'graph-vs-tree',
  difficulty: 'easy',
  type: 'conceptual',

  description:
    'Explain the difference between a graph and a tree. Can a tree be considered a graph?',

  inputFormat: 'N/A',
  outputFormat: 'Text explanation',

  constraints: [],
  examples: [],
  testCases: [],

  starterCode: {
    cpp: '',
    java: '',
    python: '',
    javascript: '',
    typescript: ''
  },

  functionSignature: {
    name: '',
    returnType: '',
    params: []
  }
},

{
  _id: 'q3',
  title: 'Detect Cycle in Directed Graph',
  slug: 'detect-cycle-directed-graph',
  difficulty: 'hard',
  type: 'conceptual',

  description:
    'Explain how to detect a cycle in a directed graph and analyze time complexity.',

  inputFormat: 'Graph',
  outputFormat: 'Explanation',

  constraints: [],
  examples: [],
  testCases: [],

  starterCode: {
    cpp: '',
    java: '',
    python: '',
    javascript: '',
    typescript: ''
  },

  functionSignature: {
    name: '',
    returnType: '',
    params: []
  }
},

{
  _id: 'q4',
  title: 'Check Bipartite Graph',
  slug: 'check-bipartite',
  difficulty: 'medium',
  type: 'coding',
  description:
    'Check whether a graph is bipartite using BFS or DFS.',
  inputFormat: 'edges: number[][]',
  outputFormat: 'boolean',
  constraints: ['1 <= edges.length <= 10^4'],
  examples: [
    {
      input: '[[1,2],[2,3],[3,4],[4,1]]',
      output: 'true'
    }
  ],
  testCases: [
    { input: '[[1,2],[2,3],[3,1]]', output: 'false' },
    { input: '[[1,2],[3,4]]', output: 'true' }
  ],
  starterCode: {
    cpp: `bool isBipartite(vector<vector<int>>& edges) {

}`,
        java: `public boolean isBipartite(int[][] edges) {
}`,
        python: `def isBipartite(edges):
pass`,
        javascript: `function isBipartite(edges) {
}`,
        typescript: `function isBipartite(edges: number[][]): boolean {
}`
},

  functionSignature: {
    name: 'isBipartite',
    returnType: 'boolean',
    params: [{ name: 'edges', type: 'number[][]' }]
  }
},

{
  _id: 'q5',
  title: 'Maximum Product in Grid',
  slug: 'max-product-grid',
  difficulty: 'medium',
  type: 'coding',

  description:
    'Find the maximum product of any two numbers in a 2D grid.',

  inputFormat: 'grid: number[][]',
  outputFormat: 'number',

  constraints: ['1 <= grid.length <= 1000'],

  examples: [
    {
      input: '[[1,2,3],[4,5,6]]',
      output: '30'
    }
  ],

  testCases: [
    { input: '[[1,2,3],[4,5,6]]', output: '30' },
    { input: '[[-10,-10],[5,2]]', output: '100' }
  ],

  starterCode: {
    cpp: `int maxProduct(vector<vector<int>>& grid) {

}`,
        java: `public int maxProduct(int[][] grid) {
}`,
        python: `def maxProduct(grid):
pass`,
        javascript: `function maxProduct(grid) {
}`,
        typescript: `function maxProduct(grid: number[][]): number {
}`
},

  functionSignature: {
    name: 'maxProduct',
    returnType: 'number',
    params: [{ name: 'grid', type: 'number[][]' }]
  }
},

{
  _id: 'q6',
  title: 'Time Complexity of Search',
  slug: 'time-complexity-search',
  difficulty: 'easy',
  type: 'conceptual',

  description:
    'What is the time complexity of searching in an unsorted array?',

  inputFormat: 'N/A',
  outputFormat: 'Explanation',

  constraints: [],
  examples: [],
  testCases: [],

  starterCode: {
    cpp: '',
    java: '',
    python: '',
    javascript: '',
    typescript: ''
  },

  functionSignature: {
    name: '',
    returnType: '',
    params: []
  }
},

{
  _id: 'q7',
  title: 'BFS Traversal',
  slug: 'bfs-traversal',
  difficulty: 'medium',
  type: 'coding',

  description:
    'Perform BFS traversal on adjacency matrix.',

  inputFormat: 'graph: number[][], start: number',
  outputFormat: 'number[]',

  constraints: ['graph is undirected'],

  examples: [
    {
      input: 'graph=[[0,1],[1,0]], start=0',
      output: '[0,1]'
    }
  ],

  testCases: [
    { input: '[[0,1],[1,0]],0', output: '[0,1]' }
  ],

  starterCode: {
    cpp: `vector<int> bfs(vector<vector<int>>& graph, int start) {

}`,
        java: `public int[] bfs(int[][] graph, int start) {
}`,
        python: `def bfs(graph, start):
pass`,
        javascript: `function bfs(graph, start) {
}`,
        typescript: `function bfs(graph: number[][], start: number): number[] {
}`
},

  functionSignature: {
    name: 'bfs',
    returnType: 'number[]',
    params: [
      { name: 'graph', type: 'number[][]' },
      { name: 'start', type: 'number' }
    ]
  }
},

{
  _id: 'q8',
  title: 'Longest Increasing Subsequence',
  slug: 'lis',
  difficulty: 'hard',
  type: 'coding',

  description:
    'Find length of longest increasing subsequence.',

  inputFormat: 'nums: number[]',
  outputFormat: 'number',

  constraints: ['O(n log n) expected'],

  examples: [
    {
      input: '[10,9,2,5,3,7,101,18]',
      output: '4'
    }
  ],

  testCases: [
    { input: '[10,9,2,5,3,7,101,18]', output: '4' },
    { input: '[1,2,3,4,5]', output: '5' }
  ],

  starterCode: {
    cpp: `int lengthOfLIS(vector<int>& nums) {

}`,
        java: `public int lengthOfLIS(int[] nums) {
}`,
        python: `def lengthOfLIS(nums):
pass`,
        javascript: `function lengthOfLIS(nums) {
}`,
        typescript: `function lengthOfLIS(nums: number[]): number {
}`
},

  functionSignature: {
    name: 'lengthOfLIS',
    returnType: 'number',
    params: [{ name: 'nums', type: 'number[]' }]
  }
},

{
  _id: 'q9',
  title: 'LRU Cache Design',
  slug: 'lru-cache',
  difficulty: 'hard',
  type: 'coding',

  description:
    'Design LRU Cache with O(1) get and put.',

  inputFormat: 'operations',
  outputFormat: 'results',

  constraints: ['O(1) required'],

  examples: [],
  testCases: [],

  starterCode: {
    cpp: `class LRUCache {

public:
LRUCache(int capacity) {}
int get(int key) {}
void put(int key, int value) {}
};`,
        java: `class LRUCache {
public LRUCache(int capacity) {}
public int get(int key) {}
public void put(int key, int value) {}
}`,
        python: `class LRUCache:
def **init**(self, capacity):
pass
def get(self, key):
pass
def put(self, key, value):
pass`,
        javascript: `class LRUCache {
constructor(capacity) {}
get(key) {}
put(key, value) {}
}`,
        typescript: `class LRUCache {
constructor(capacity: number) {}
get(key: number): number {}
put(key: number, value: number): void {}
}`
},

  functionSignature: {
    name: 'LRUCache',
    returnType: 'class',
    params: [{ name: 'capacity', type: 'number' }]
  }
}

],

currentQuestionIndex: 0,
overallFeedback: '',
overallScore: null,
createdAt: new Date().toISOString(),
__v: 0
};
