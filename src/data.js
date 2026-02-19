// ============================================================================
// CODE SNIPPETS DATA — LeetCode solutions for typing practice
// ============================================================================

export const CODE_SNIPPETS = [
  { label: "Two Sum", lang: "python", difficulty: "Easy",
    code: `def twoSum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []` },
  { label: "Valid Parentheses", lang: "python", difficulty: "Easy",
    code: `def isValid(s):\n    stack = []\n    mapping = {")": "(", "}": "{", "]": "["}\n    for char in s:\n        if char in mapping:\n            top = stack.pop() if stack else "#"\n            if mapping[char] != top:\n                return False\n        else:\n            stack.append(char)\n    return not stack` },
  { label: "Merge Two Sorted Lists", lang: "python", difficulty: "Easy",
    code: `def mergeTwoLists(l1, l2):\n    dummy = ListNode(0)\n    current = dummy\n    while l1 and l2:\n        if l1.val <= l2.val:\n            current.next = l1\n            l1 = l1.next\n        else:\n            current.next = l2\n            l2 = l2.next\n        current = current.next\n    current.next = l1 or l2\n    return dummy.next` },
  { label: "Best Time to Buy and Sell Stock", lang: "python", difficulty: "Easy",
    code: `def maxProfit(prices):\n    min_price = float("inf")\n    max_profit = 0\n    for price in prices:\n        if price < min_price:\n            min_price = price\n        elif price - min_price > max_profit:\n            max_profit = price - min_price\n    return max_profit` },
  { label: "Valid Palindrome", lang: "python", difficulty: "Easy",
    code: `def isPalindrome(s):\n    filtered = "".join(c.lower() for c in s if c.isalnum())\n    left, right = 0, len(filtered) - 1\n    while left < right:\n        if filtered[left] != filtered[right]:\n            return False\n        left += 1\n        right -= 1\n    return True` },
  { label: "Maximum Subarray", lang: "python", difficulty: "Medium",
    code: `def maxSubArray(nums):\n    max_sum = nums[0]\n    current_sum = nums[0]\n    for i in range(1, len(nums)):\n        current_sum = max(nums[i], current_sum + nums[i])\n        max_sum = max(max_sum, current_sum)\n    return max_sum` },
  { label: "Binary Tree Level Order", lang: "python", difficulty: "Medium",
    code: `def levelOrder(root):\n    if not root:\n        return []\n    result = []\n    queue = [root]\n    while queue:\n        level = []\n        next_queue = []\n        for node in queue:\n            level.append(node.val)\n            if node.left:\n                next_queue.append(node.left)\n            if node.right:\n                next_queue.append(node.right)\n        result.append(level)\n        queue = next_queue\n    return result` },
  { label: "LRU Cache", lang: "python", difficulty: "Medium",
    code: `class LRUCache:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.cache = {}\n        self.order = []\n\n    def get(self, key):\n        if key in self.cache:\n            self.order.remove(key)\n            self.order.append(key)\n            return self.cache[key]\n        return -1\n\n    def put(self, key, value):\n        if key in self.cache:\n            self.order.remove(key)\n        elif len(self.cache) >= self.capacity:\n            oldest = self.order.pop(0)\n            del self.cache[oldest]\n        self.cache[key] = value\n        self.order.append(key)` },
  { label: "Three Sum", lang: "python", difficulty: "Medium",
    code: `def threeSum(nums):\n    nums.sort()\n    result = []\n    for i in range(len(nums) - 2):\n        if i > 0 and nums[i] == nums[i - 1]:\n            continue\n        left, right = i + 1, len(nums) - 1\n        while left < right:\n            total = nums[i] + nums[left] + nums[right]\n            if total == 0:\n                result.append([nums[i], nums[left], nums[right]])\n                while left < right and nums[left] == nums[left + 1]:\n                    left += 1\n                while left < right and nums[right] == nums[right - 1]:\n                    right -= 1\n                left += 1\n                right -= 1\n            elif total < 0:\n                left += 1\n            else:\n                right -= 1\n    return result` },
  { label: "Coin Change", lang: "python", difficulty: "Medium",
    code: `def coinChange(coins, amount):\n    dp = [float("inf")] * (amount + 1)\n    dp[0] = 0\n    for coin in coins:\n        for x in range(coin, amount + 1):\n            dp[x] = min(dp[x], dp[x - coin] + 1)\n    return dp[amount] if dp[amount] != float("inf") else -1` },
  { label: "Number of Islands", lang: "python", difficulty: "Medium",
    code: `def numIslands(grid):\n    if not grid:\n        return 0\n    count = 0\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == "1":\n                dfs(grid, i, j)\n                count += 1\n    return count\n\ndef dfs(grid, i, j):\n    if i < 0 or j < 0 or i >= len(grid) or j >= len(grid[0]):\n        return\n    if grid[i][j] != "1":\n        return\n    grid[i][j] = "0"\n    dfs(grid, i + 1, j)\n    dfs(grid, i - 1, j)\n    dfs(grid, i, j + 1)\n    dfs(grid, i, j - 1)` },
  { label: "Two Sum", lang: "javascript", difficulty: "Easy",
    code: `function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}` },
  { label: "Valid Parentheses", lang: "javascript", difficulty: "Easy",
    code: `function isValid(s) {\n    const stack = [];\n    const map = { ")": "(", "}": "{", "]": "[" };\n    for (const char of s) {\n        if (map[char]) {\n            if (stack.pop() !== map[char]) return false;\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0;\n}` },
  { label: "Reverse Linked List", lang: "javascript", difficulty: "Easy",
    code: `function reverseList(head) {\n    let prev = null;\n    let current = head;\n    while (current !== null) {\n        const next = current.next;\n        current.next = prev;\n        prev = current;\n        current = next;\n    }\n    return prev;\n}` },
  { label: "Merge Intervals", lang: "javascript", difficulty: "Medium",
    code: `function merge(intervals) {\n    intervals.sort((a, b) => a[0] - b[0]);\n    const merged = [intervals[0]];\n    for (let i = 1; i < intervals.length; i++) {\n        const last = merged[merged.length - 1];\n        if (intervals[i][0] <= last[1]) {\n            last[1] = Math.max(last[1], intervals[i][1]);\n        } else {\n            merged.push(intervals[i]);\n        }\n    }\n    return merged;\n}` },
  { label: "Binary Search", lang: "javascript", difficulty: "Easy",
    code: `function search(nums, target) {\n    let left = 0;\n    let right = nums.length - 1;\n    while (left <= right) {\n        const mid = Math.floor((left + right) / 2);\n        if (nums[mid] === target) return mid;\n        if (nums[mid] < target) {\n            left = mid + 1;\n        } else {\n            right = mid - 1;\n        }\n    }\n    return -1;\n}` },
  { label: "Product Except Self", lang: "javascript", difficulty: "Medium",
    code: `function productExceptSelf(nums) {\n    const n = nums.length;\n    const result = new Array(n).fill(1);\n    let prefix = 1;\n    for (let i = 0; i < n; i++) {\n        result[i] = prefix;\n        prefix *= nums[i];\n    }\n    let suffix = 1;\n    for (let i = n - 1; i >= 0; i--) {\n        result[i] *= suffix;\n        suffix *= nums[i];\n    }\n    return result;\n}` },
  { label: "Climbing Stairs", lang: "python", difficulty: "Easy",
    code: `def climbStairs(n):\n    if n <= 2:\n        return n\n    prev, curr = 1, 2\n    for i in range(3, n + 1):\n        prev, curr = curr, prev + curr\n    return curr` },
  { label: "Word Break", lang: "python", difficulty: "Medium",
    code: `def wordBreak(s, wordDict):\n    word_set = set(wordDict)\n    dp = [False] * (len(s) + 1)\n    dp[0] = True\n    for i in range(1, len(s) + 1):\n        for j in range(i):\n            if dp[j] and s[j:i] in word_set:\n                dp[i] = True\n                break\n    return dp[len(s)]` },
  { label: "Group Anagrams", lang: "javascript", difficulty: "Medium",
    code: `function groupAnagrams(strs) {\n    const map = new Map();\n    for (const str of strs) {\n        const key = str.split("").sort().join("");\n        if (!map.has(key)) {\n            map.set(key, []);\n        }\n        map.get(key).push(str);\n    }\n    return Array.from(map.values());\n}` },
];

export const BRACKET_PAIRS = {
  "(": ")",
  "[": "]",
  "{": "}",
  '"': '"',
  "'": "'",
  "`": "`",
};

// Available language & difficulty filter options (derived from data)
export const LANGUAGES = ["all", ...new Set(CODE_SNIPPETS.map((s) => s.lang))];
export const DIFFICULTIES = ["all", "easy", "medium"];
