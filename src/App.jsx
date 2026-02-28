import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, BookOpen, Zap } from 'lucide-react';

const SortingVisualizer = () => {
  const [array, setArray] = useState([]);
  const [sorting, setSorting] = useState(false);
  const [currentAlgo, setCurrentAlgo] = useState('bubble');
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(50);
  const [comparing, setComparing] = useState([]);
  const [sorted, setSorted] = useState([]);
  const [swapping, setSwapping] = useState([]);
  const [activeTab, setActiveTab] = useState('visualizer');
  const [inputType, setInputType] = useState('random');
  const [paused, setPaused] = useState(false);
  
  const [algoInfo, setAlgoInfo] = useState({ base: 0, div: 0, phase: '' });
  
  const pauseRef = useRef(false);
  const stopRef = useRef(false);

  const algorithms = {
    bubble: { 
      name: 'Bubble Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      method: 'Exchange',
      description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if in wrong order.',
      bestFor: 'Nearly sorted data',
      pseudo: `do
  swapped = false
  for i = 1 to n-1
    if A[i-1] > A[i]
      swap(A[i-1], A[i])
      swapped = true
while swapped`
    },
    selection: { 
      name: 'Selection Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: false,
      method: 'Selection',
      description: 'Divides array into sorted and unsorted regions, repeatedly selects minimum element.',
      bestFor: 'Small arrays, minimal swaps needed',
      pseudo: `for i = 0 to n-1
  min = i
  for j = i+1 to n
    if A[j] < A[min]
      min = j
  if min != i
    swap(A[i], A[min])`
    },
    insertion: { 
      name: 'Insertion Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      method: 'Insertion',
      description: 'Builds final sorted array one item at a time, efficient for small data sets.',
      bestFor: 'Small or nearly sorted arrays',
      pseudo: `for i = 1 to n
  key = A[i]
  j = i - 1
  while j >= 0 and A[j] > key
    A[j+1] = A[j]
    j--
  A[j+1] = key`
    },
    merge: { 
      name: 'Merge Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Divide & Conquer',
      description: 'Divides array into halves, recursively sorts them, then merges sorted halves.',
      bestFor: 'Large datasets, linked lists, stable sorting required',
      pseudo: `func mergeSort(arr)
  if len(arr) <= 1 return arr
  mid = len(arr) / 2
  left = mergeSort(arr[0..mid])
  right = mergeSort(arr[mid..end])
  return merge(left, right)`
    },
    quick: { 
      name: 'Quick Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)' },
      spaceComplexity: 'O(log n)',
      stable: false,
      method: 'Divide & Conquer',
      description: 'Selects pivot element, partitions array around pivot, recursively sorts partitions.',
      bestFor: 'Average case performance, in-place sorting',
      pseudo: `func quickSort(low, high)
  if low < high
    p = partition(low, high)
    quickSort(low, p - 1)
    quickSort(p + 1, high)

func partition(low, high)
  pivot = A[high]
  i = low - 1
  for j = low to high - 1
    if A[j] < pivot
      i++
      swap(A[i], A[j])
  swap(A[i + 1], A[high])
  return i + 1`
    },
    heap: { 
      name: 'Heap Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(1)',
      stable: false,
      method: 'Selection (Heap)',
      description: 'Builds a max heap, repeatedly extracts maximum element.',
      bestFor: 'Memory-constrained systems',
      pseudo: `buildMaxHeap(A)
for i = n down to 2
  swap(A[1], A[i])
  heapSize--
  maxHeapify(A, 1)`
    },
    tim: { 
      name: 'Tim Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Hybrid (Merge + Insertion)',
      description: 'Hybrid sorting algorithm derived from merge sort and insertion sort, used in Python and Java.',
      bestFor: 'Real-world data with partial ordering',
      pseudo: `for i = 0 to n step RUN
  insertionSort(A, i, min(i+RUN, n))
for size = RUN to n
  for left = 0 to n step 2*size
    merge(left, mid, right)`
    },
    intro: { 
      name: 'Introsort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(log n)',
      stable: false,
      method: 'Hybrid (Quick + Heap + Insertion)',
      description: 'Begins with quicksort, switches to heapsort when recursion depth exceeds threshold.',
      bestFor: 'General purpose, avoiding quicksort worst case',
      pseudo: `func introSort(A, depth)
  if len(A) < 16
    insertionSort(A)
  else if depth == 0
    heapSort(A)
  else
    p = partition(A)
    introSort(A[0..p], depth-1)
    introSort(A[p..end], depth-1)`
    },
    counting: { 
      name: 'Counting Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n + k)' },
      spaceComplexity: 'O(k)',
      stable: true,
      method: 'Counting',
      description: 'Counts occurrences of each value, calculates positions. Where k is range of input.',
      bestFor: 'Small integer ranges (k ≈ n)',
      pseudo: `count = array of k zeros
for x in input: count[x]++
total = 0
for i = 0 to k:
  oldCount = count[i]
  count[i] = total
  total += oldCount
for x in input:
  output[count[x]] = x
  count[x]++`
    },
    bucket: { 
      name: 'Bucket Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n²)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Distributes elements into buckets, sorts each bucket, concatenates results.',
      bestFor: 'Uniformly distributed data',
      pseudo: `buckets = n empty lists
for x in input:
  idx = floor(x * n / k)
  buckets[idx].append(x)
for b in buckets:
  sort(b)
return concatenate(buckets)`
    },
    lsdRadix: { 
      name: 'LSD Radix Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Sorts from least significant digit to most significant digit using stable sort.',
      bestFor: 'd is small relative to n',
      pseudo: `k = max(A)
exp = 1
while k / exp > 0
  countingSortByDigit(A, exp)
  exp *= 10`
    },
    msdRadix: { 
      name: 'MSD Radix Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Sorts from most significant digit to least significant digit, can terminate early.',
      bestFor: 'Variable length keys, string sorting',
      pseudo: `func msdSort(A, digit)
  if len(A) <= 1 or digit < 0 return
  buckets = partitionByDigit(A, digit)
  for b in buckets
    msdSort(b, digit-1)
  concatenate(buckets)`
    },
    baseNRadix: { 
      name: 'Base-n Radix Sort (BNRS)', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(c·n)', avg: 'O(c·n)', worst: 'O(c·n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Distribution',
      description: 'Radix sort with configurable base n. c = log_n(k).',
      bestFor: 'Large k values, tunable performance',
      pseudo: `base = n
for exp = 1 to k step *base
  count = zeroArray(base)
  for x in A: count[digit(x, exp)]++
  accumulate(count)
  buildOutput(A, count, exp)`
    },
    spLsd: { 
      name: 'SP-LSD (Research)', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(n)', avg: 'O(c·n)', worst: 'O(c·n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Adaptive Partitioning',
      description: 'Optimized BNRS. Uses partitioning to skip sorted elements. Speedup is subject to skewed datasets. c = log_n(k).',
      bestFor: 'Skewed data (Effective O(n))',
      pseudo: `Algorithm SP-LSD(A):
  R <- floor(log_n(k)) + 1
  Counting-Sort-by-Digit(A, 0, n, 1, n)
  first_active <- 0
  for r <- 2 to R:
    div <- n^(r-1)
    partition_point <- Stable-Partition(A, first_active, n, floor(x/div) == 0)
    Counting-Sort-by-Digit(A, partition_point, n, div, n)
    first_active <- partition_point`
    }
  };

  const generateArray = (type) => {
    let newArray = [];
    const max = 500;
    const spLsdMax = Math.pow(arraySize, 3);

    switch(type) {
      case 'random':
        newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * max) + 1);
        break;
      case 'nearly-sorted':
        newArray = Array.from({ length: arraySize }, (_, i) => i * (max / arraySize) + 1);
        for(let i = 0; i < arraySize * 0.1; i++) {
          const idx1 = Math.floor(Math.random() * arraySize);
          const idx2 = Math.floor(Math.random() * arraySize);
          [newArray[idx1], newArray[idx2]] = [newArray[idx2], newArray[idx1]];
        }
        break;
      case 'reversed':
        newArray = Array.from({ length: arraySize }, (_, i) => max - (i * (max / arraySize)));
        break;
      case 'few-unique':
        const uniqueVals = [5, 50, 100, 150, 200, 500];
        newArray = Array.from({ length: arraySize }, () => uniqueVals[Math.floor(Math.random() * uniqueVals.length)]);
        break;
      case 'skewed':
        const smallVals = Math.floor(arraySize * 0.7);
        const largeVals = arraySize - smallVals;
        newArray = [
          ...Array.from({ length: smallVals }, () => Math.floor(Math.random() * (arraySize - 1)) + 1), 
          ...Array.from({ length: largeVals }, () => Math.floor(Math.random() * (spLsdMax - Math.pow(arraySize, 2))) + Math.pow(arraySize, 2))
        ];
        
        for(let i = newArray.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        break;
      default:
        newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * max) + 1);
    }
    
    setArray(newArray);
    setComparing([]);
    setSorted([]);
    setSwapping([]);
    setAlgoInfo({ base: 0, div: 0, phase: '' });
  };

  useEffect(() => {
    generateArray(inputType);
  }, [arraySize, inputType]);

  const sleep = (ms) => new Promise(resolve => {
    const check = () => {
      if (stopRef.current) { resolve(); return; }
      if (!pauseRef.current) setTimeout(resolve, ms);
      else setTimeout(check, 100);
    };
    check();
  });

  const bubbleSort = async (arr) => {
    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        await sleep(101 - speed);
        if (arr[j] > arr[j + 1]) {
          setSwapping([j, j + 1]);
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          setArray([...arr]);
          await sleep(101 - speed);
          setSwapping([]);
        }
      }
      setSorted(p => [...p, arr.length - 1 - i]);
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const selectionSort = async (arr) => {
    for (let i = 0; i < arr.length - 1; i++) {
      if (stopRef.current) return;
      let minIdx = i;
      for (let j = i + 1; j < arr.length; j++) {
        if (stopRef.current) return;
        setComparing([minIdx, j]);
        await sleep(101 - speed);
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        setSwapping([i, minIdx]);
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        setArray([...arr]);
        await sleep(101 - speed);
        setSwapping([]);
      }
      setSorted(p => [...p, i]);
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const insertionSort = async (arr) => {
    setSorted([0]);
    for (let i = 1; i < arr.length; i++) {
      if (stopRef.current) return;
      const key = arr[i];
      let j = i - 1;
      setComparing([i]);
      await sleep(101 - speed);
      while (j >= 0) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        await sleep(101 - speed);
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          setArray([...arr]);
          j--;
        } else break;
      }
      arr[j + 1] = key;
      setArray([...arr]);
      setSorted(p => [...p, i]);
    }
    setComparing([]);
  };

  const merge = async (arr, l, m, r) => {
    const L = arr.slice(l, m + 1);
    const R = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    
    while (i < L.length && j < R.length) {
      if (stopRef.current) return;
      setComparing([l + i, m + 1 + j]);
      await sleep(101 - speed);
      if (L[i] <= R[j]) {
        arr[k] = L[i];
        i++;
      } else {
        arr[k] = R[j];
        j++;
      }
      setArray([...arr]);
      k++;
    }
    while (i < L.length) { if (stopRef.current) return; arr[k++] = L[i++]; setArray([...arr]); await sleep(101 - speed); }
    while (j < R.length) { if (stopRef.current) return; arr[k++] = R[j++]; setArray([...arr]); await sleep(101 - speed); }
  };

  const mergeSortHelper = async (arr, l, r) => {
    if (stopRef.current || l >= r) return;
    const m = Math.floor((l + r) / 2);
    await mergeSortHelper(arr, l, m);
    await mergeSortHelper(arr, m + 1, r);
    await merge(arr, l, m, r);
  };

  const mergeSort = async (arr) => {
    await mergeSortHelper(arr, 0, arr.length - 1);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const partition = async (arr, low, high) => {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      if (stopRef.current) return i + 1;
      setComparing([j, high]);
      await sleep(101 - speed);
      if (arr[j] < pivot) {
        i++;
        setSwapping([i, j]);
        [arr[i], arr[j]] = [arr[j], arr[i]];
        setArray([...arr]);
        await sleep(101 - speed);
        setSwapping([]);
      }
    }
    setSwapping([i + 1, high]);
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    setArray([...arr]);
    await sleep(101 - speed);
    setSwapping([]);
    return i + 1;
  };

  const quickSortHelper = async (arr, low, high) => {
    if (stopRef.current || low >= high) return;
    const pi = await partition(arr, low, high);
    await quickSortHelper(arr, low, pi - 1);
    await quickSortHelper(arr, pi + 1, high);
  };

  const quickSort = async (arr) => {
    await quickSortHelper(arr, 0, arr.length - 1);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const heapify = async (arr, n, i) => {
    if (stopRef.current) return;
    let largest = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < n) {
      setComparing([l, largest]);
      await sleep(101 - speed);
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < n) {
      setComparing([r, largest]);
      await sleep(101 - speed);
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest !== i) {
      setSwapping([i, largest]);
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      setArray([...arr]);
      await sleep(101 - speed);
      setSwapping([]);
      await heapify(arr, n, largest);
    }
  };

  const heapSort = async (arr) => {
    const n = arr.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      if (stopRef.current) return;
      await heapify(arr, n, i);
    }
    for (let i = n - 1; i > 0; i--) {
      if (stopRef.current) return;
      setSwapping([0, i]);
      [arr[0], arr[i]] = [arr[i], arr[0]];
      setArray([...arr]);
      await sleep(101 - speed);
      setSwapping([]);
      setSorted(p => [...p, i]);
      await heapify(arr, i, 0);
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const timSort = async (arr) => {
    const RUN = 32;
    const n = arr.length;
    for (let start = 0; start < n; start += RUN) {
      if (stopRef.current) return;
      const end = Math.min(start + RUN - 1, n - 1);
      for (let i = start + 1; i <= end; i++) {
        if (stopRef.current) return;
        const key = arr[i];
        let j = i - 1;
        while (j >= start && arr[j] > key) {
          if (stopRef.current) return;
          setComparing([j, j + 1]);
          await sleep(101 - speed);
          arr[j + 1] = arr[j];
          setArray([...arr]);
          j--;
        }
        arr[j + 1] = key;
        setArray([...arr]);
      }
    }
    for (let size = RUN; size < n; size = 2 * size) {
      for (let start = 0; start < n; start += 2 * size) {
        if (stopRef.current) return;
        const mid = start + size - 1;
        const end = Math.min(start + 2 * size - 1, n - 1);
        if (mid < end) await merge(arr, start, mid, end);
      }
    }
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const introSortHelper = async (arr, low, high, maxDepth) => {
    if (stopRef.current) return;
    if (high - low < 16) {
      for (let i = low + 1; i <= high; i++) {
        if (stopRef.current) return;
        const key = arr[i];
        let j = i - 1;
        while (j >= low && arr[j] > key) {
          if (stopRef.current) return;
          setComparing([j, j + 1]);
          await sleep(101 - speed);
          arr[j + 1] = arr[j];
          setArray([...arr]);
          j--;
        }
        arr[j + 1] = key;
        setArray([...arr]);
      }
      return;
    }
    if (maxDepth === 0) {
      for (let i = Math.floor((high - low) / 2); i >= 0; i--) {
        await heapify(arr, high - low + 1, i);
      }
      for (let i = high; i > low; i--) {
        if (stopRef.current) return;
        setSwapping([low, i]);
        [arr[low], arr[i]] = [arr[i], arr[low]];
        setArray([...arr]);
        await sleep(101 - speed);
        setSwapping([]);
        await heapify(arr, i - low, 0);
      }
      return;
    }
    const pi = await partition(arr, low, high);
    await introSortHelper(arr, low, pi - 1, maxDepth - 1);
    await introSortHelper(arr, pi + 1, high, maxDepth - 1);
  };

  const introSort = async (arr) => {
    const maxDepth = Math.floor(Math.log2(arr.length)) * 2;
    await introSortHelper(arr, 0, arr.length - 1, maxDepth);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
    setComparing([]);
  };

  const countingSort = async (arr) => {
    const max = Math.max(...arr), min = Math.min(...arr);
    const range = max - min + 1;
    const count = new Array(range).fill(0);
    const output = new Array(arr.length).fill(0);
    for (let i = 0; i < arr.length; i++) {
      if (stopRef.current) return;
      setComparing([i]);
      count[arr[i] - min]++;
      await sleep(101 - speed);
    }
    for (let i = 1; i < range; i++) count[i] += count[i - 1];
    for (let i = arr.length - 1; i >= 0; i--) {
      if (stopRef.current) return;
      output[count[arr[i] - min] - 1] = arr[i];
      count[arr[i] - min]--;
    }
    for (let i = 0; i < arr.length; i++) {
      if (stopRef.current) return;
      arr[i] = output[i];
      setArray([...arr]);
      setSorted(p => [...p, i]);
      await sleep(101 - speed);
    }
    setComparing([]);
  };

  const bucketSort = async (arr) => {
    if (arr.length === 0) return;
    const max = Math.max(...arr), min = Math.min(...arr);
    const bucketCnt = Math.floor(Math.sqrt(arr.length));
    const bucketSize = Math.ceil((max - min + 1) / bucketCnt);
    const buckets = Array.from({ length: bucketCnt }, () => []);
    for (let i = 0; i < arr.length; i++) {
      if (stopRef.current) return;
      setComparing([i]);
      const bucketIdx = Math.min(Math.floor((arr[i] - min) / bucketSize), bucketCnt - 1);
      buckets[bucketIdx].push(arr[i]);
      await sleep(101 - speed);
    }
    let idx = 0;
    for (let bucket of buckets) {
      if (stopRef.current) return;
      bucket.sort((a, b) => a - b);
      for (let val of bucket) {
        if (stopRef.current) return;
        arr[idx] = val;
        setArray([...arr]);
        setSorted(p => [...p, idx]);
        idx++;
        await sleep(101 - speed);
      }
    }
    setComparing([]);
  };

  const countingSortForRadix = async (arr, exp) => {
    const n = arr.length;
    const output = new Array(n).fill(0);
    const count = new Array(10).fill(0);
    for (let i = 0; i < n; i++) {
      if (stopRef.current) return;
      const digit = Math.floor(arr[i] / exp) % 10;
      count[digit]++;
      setComparing([i]);
      await sleep(101 - speed);
    }
    for (let i = 1; i < 10; i++) count[i] += count[i - 1];
    for (let i = n - 1; i >= 0; i--) {
      if (stopRef.current) return;
      const digit = Math.floor(arr[i] / exp) % 10;
      output[count[digit] - 1] = arr[i];
      count[digit]--;
    }
    for (let i = 0; i < n; i++) {
      if (stopRef.current) return;
      arr[i] = output[i];
      setArray([...arr]);
      await sleep(101 - speed);
    }
  };

  const lsdRadixSort = async (arr) => {
    const max = Math.max(...arr);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      if (stopRef.current) return;
      await countingSortForRadix(arr, exp);
    }
    setComparing([]);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  };

  const msdRadixSortHelper = async (arr, l, r, exp) => {
    if (stopRef.current || l >= r || exp < 1) return;
    const buckets = Array.from({ length: 10 }, () => []);
    for (let i = l; i <= r; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      buckets[digit].push(arr[i]);
      setComparing([i]);
      await sleep(101 - speed);
    }
    let idx = l;
    for (let i = 0; i < 10; i++) {
      const start = idx;
      for (let val of buckets[i]) {
        if (stopRef.current) return;
        arr[idx++] = val;
        setArray([...arr]);
        await sleep(101 - speed);
      }
      if (buckets[i].length > 1) {
        await msdRadixSortHelper(arr, start, idx - 1, Math.floor(exp / 10));
      }
    }
  };

  const msdRadixSort = async (arr) => {
    if (arr.length === 0) return;
    const max = Math.max(...arr);
    let exp = 1;
    while (Math.floor(max / exp) >= 10) exp *= 10;
    await msdRadixSortHelper(arr, 0, arr.length - 1, exp);
    setComparing([]);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  };

  const baseNRadixSort = async (arr) => {
    if (arr.length === 0) return;
    const max = Math.max(...arr);
    const base = arr.length;
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= base) {
      if (stopRef.current) return;
      const n = arr.length;
      const output = new Array(n).fill(0);
      const count = new Array(base).fill(0);
      for (let i = 0; i < n; i++) {
        if (stopRef.current) return;
        const digit = Math.floor(arr[i] / exp) % base;
        count[digit]++;
        setComparing([i]);
        await sleep(101 - speed);
      }
      for (let i = 1; i < base; i++) count[i] += count[i - 1];
      for (let i = n - 1; i >= 0; i--) {
        if (stopRef.current) return;
        const digit = Math.floor(arr[i] / exp) % base;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
      }
      for (let i = 0; i < n; i++) {
        if (stopRef.current) return;
        arr[i] = output[i];
        setArray([...arr]);
        await sleep(101 - speed);
      }
    }
    setComparing([]);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  };

  const countingSortByDigitSPLSD = async (arr, start, end, div, base) => {
    const n = end - start;
    if (n <= 1) return;

    const count = new Array(base).fill(0);
    const output = new Array(n).fill(0);

    for (let i = start; i < end; i++) {
      if (stopRef.current) return;
      const digit = Math.floor(arr[i] / div) % base;
      count[digit]++;
      setComparing([i]); 
      await sleep(101 - speed);
    }

    for (let i = 1; i < base; i++) {
      count[i] += count[i - 1];
    }

    for (let i = end - 1; i >= start; i--) {
      if (stopRef.current) return;
      const digit = Math.floor(arr[i] / div) % base;
      output[count[digit] - 1] = arr[i];
      count[digit]--;
    }

    for (let i = 0; i < n; i++) {
      if (stopRef.current) return;
      arr[start + i] = output[i];
      setArray([...arr]);
      await sleep(101 - speed);
    }
  };

  const stablePartition = async (arr, start, end, div) => {
    const trueList = [];
    const falseList = [];
    
    for (let i = start; i < end; i++) {
      if (stopRef.current) return start;
      setComparing([i]);
      await sleep(101 - speed);
      
      const val = arr[i];
      if (Math.floor(val / div) === 0) {
        trueList.push(val);
      } else {
        falseList.push(val);
      }
    }
    
    const partitionPoint = start + trueList.length;
    
    const combined = [...trueList, ...falseList];
    for (let i = 0; i < combined.length; i++) {
      if (stopRef.current) return start;
      arr[start + i] = combined[i];
      setArray([...arr]);
      setSwapping([start + i]);
      await sleep(101 - speed);
      setSwapping([]);
    }
    
    return partitionPoint;
  };

  const spLsdSort = async (arr) => {
    const n = arr.length;
    if (n <= 1) return;

    const k = Math.max(...arr);
    const base = 10; 
    
    const R = Math.floor(Math.log(k) / Math.log(base)) + 1;

    setAlgoInfo({ base, div: 1, phase: 'Initial Pass (Units)' });
    await countingSortByDigitSPLSD(arr, 0, n, 1, base);
    
    let firstActive = 0;
    
    for (let r = 2; r <= R; r++) {
      if (stopRef.current) return;
      
      const div = Math.pow(base, r - 1);
      setAlgoInfo({ base, div, phase: `Partitioning < ${div}` });
      
      const partitionPoint = await stablePartition(arr, firstActive, n, div);
      
      const newSorted = [];
      for(let j=0; j < partitionPoint; j++) newSorted.push(j);
      setSorted(newSorted);

      setAlgoInfo({ base, div, phase: `Sorting Active by n^${r-1}` });
      await countingSortByDigitSPLSD(arr, partitionPoint, n, div, base);
      
      firstActive = partitionPoint;
      if (firstActive === n) break;
    }

    setSorted(Array.from({ length: n }, (_, i) => i));
    setComparing([]);
    setAlgoInfo({ base: 0, div: 0, phase: 'Complete' });
  };

  const startSorting = async () => {
    setSorting(true);
    setPaused(false);
    pauseRef.current = false;
    stopRef.current = false;
    setComparing([]);
    setSorted([]);
    setSwapping([]);
    setAlgoInfo({ base: 0, div: 0, phase: '' });
    
    const arrCopy = [...array];
    const sortFunctions = {
      bubble: bubbleSort,
      selection: selectionSort,
      insertion: insertionSort,
      merge: mergeSort,
      quick: quickSort,
      heap: heapSort,
      tim: timSort,
      intro: introSort,
      counting: countingSort,
      bucket: bucketSort,
      lsdRadix: lsdRadixSort,
      msdRadix: msdRadixSort,
      baseNRadix: baseNRadixSort,
      spLsd: spLsdSort
    };
    
    try {
      await sortFunctions[currentAlgo](arrCopy);
    } catch (e) {
      console.error('Sorting error:', e);
    }
    setSorting(false);
  };

  const togglePause = () => {
    setPaused(!paused);
    pauseRef.current = !pauseRef.current;
  };

  const reset = () => {
    stopRef.current = true;
    setSorting(false);
    setPaused(false);
    pauseRef.current = false;
    setTimeout(() => {
      stopRef.current = false;
      generateArray(inputType);
    }, 100);
  };

  const getBarColor = (idx) => {
    if (sorted.includes(idx)) return 'bg-green-500';
    if (swapping.includes(idx)) return 'bg-red-500';
    if (comparing.includes(idx)) return 'bg-yellow-400';
    return 'bg-blue-600';
  };

  const maxHeight = 400;

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-100 p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="text-left mb-8">
          <h1 className="text-4xl font-bold mb-1 text-white">
            Sorting Algorithm Visualizer
          </h1>
          <p className="text-gray-400 text-sm">Featuring SP-LSD Research</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('visualizer')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'visualizer' 
                ? 'bg-orange-600 text-white' 
                : 'bg-[#1e2329] text-gray-400 hover:bg-[#262c34]'
            }`}
          >
            Visualizer
          </button>
          <button
            onClick={() => {
              setActiveTab('spLsd');
              setInputType('skewed'); 
              setCurrentAlgo('spLsd');
            }}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'spLsd' 
                ? 'bg-orange-600 text-white' 
                : 'bg-[#1e2329] text-gray-400 hover:bg-[#262c34]'
            }`}
          >
            SP-LSD Research Showcase
          </button>
          <button
            onClick={() => setActiveTab('algorithms')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'algorithms' 
                ? 'bg-orange-600 text-white' 
                : 'bg-[#1e2329] text-gray-400 hover:bg-[#262c34]'
            }`}
          >
            Algorithms
          </button>
        </div>

        {activeTab === 'visualizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 bg-[#161b22] p-5 rounded-lg border border-[#30363d]">
              <h3 className="text-lg font-bold mb-6 text-white">Controls</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">Algorithm</label>
                  <div className="relative">
                    <select
                      value={currentAlgo}
                      onChange={(e) => setCurrentAlgo(e.target.value)}
                      disabled={sorting}
                      className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-1 focus:ring-orange-500 focus:outline-none appearance-none"
                    >
                      <optgroup label="Comparison-Based">
                        <option value="bubble">Bubble Sort</option>
                        <option value="selection">Selection Sort</option>
                        <option value="insertion">Insertion Sort</option>
                        <option value="merge">Merge Sort</option>
                        <option value="quick">Quick Sort</option>
                        <option value="heap">Heap Sort</option>
                        <option value="tim">Tim Sort</option>
                        <option value="intro">Introsort</option>
                      </optgroup>
                      <optgroup label="Non-Comparison Based">
                        <option value="counting">Counting Sort</option>
                        <option value="bucket">Bucket Sort</option>
                        <option value="lsdRadix">LSD Radix Sort</option>
                        <option value="msdRadix">MSD Radix Sort</option>
                        <option value="baseNRadix">Base-n Radix</option>
                        <option value="spLsd">SP-LSD (Research)</option>
                      </optgroup>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">Input Type</label>
                  <div className="relative">
                    <select
                      value={inputType}
                      onChange={(e) => setInputType(e.target.value)}
                      disabled={sorting}
                      className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-1 focus:ring-orange-500 focus:outline-none appearance-none"
                    >
                      <option value="random">Random</option>
                      <option value="nearly-sorted">Nearly Sorted</option>
                      <option value="reversed">Reversed</option>
                      <option value="few-unique">Few Unique</option>
                      <option value="skewed">Skewed (SP-LSD Showcase)</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Size: {arraySize}</label>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    value={arraySize}
                    onChange={(e) => setArraySize(Number(e.target.value))}
                    disabled={sorting}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Speed: {speed}</label>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={sorting ? togglePause : startSorting}
                    disabled={!sorting && array.length === 0}
                    className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    {sorting ? (paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />) : <Play size={16} fill="currentColor" />}
                    {sorting ? (paused ? 'Resume' : 'Pause') : 'Start'}
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 bg-[#21262d] hover:bg-[#30363d] text-gray-200 py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2 border border-[#363b42]"
                  >
                    <RotateCcw size={16} /> Reset
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-4">
              <div className="bg-[#161b22] p-4 rounded-lg border border-[#30363d] grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-white text-lg">{algorithms[currentAlgo].name}</h3>
                        <div className="text-xs text-gray-500 font-mono">
                            <span className="mr-3">T: <span className="text-orange-400">{algorithms[currentAlgo].timeComplexity.avg}</span></span>
                            <span>S: {algorithms[currentAlgo].spaceComplexity}</span>
                        </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{algorithms[currentAlgo].description}</p>
                    
                    {currentAlgo === 'spLsd' && sorting && (
                      <div className="mt-2 p-2 bg-[#0d1117] rounded border border-orange-900/50 text-xs font-mono">
                        <div className="flex justify-between text-orange-400">
                          <span>Base: {algoInfo.base}</span>
                          <span>Partition: {algoInfo.div}</span>
                        </div>
                        <div className="text-gray-400 mt-1">{algoInfo.phase}</div>
                      </div>
                    )}

                    <div className="flex gap-2 text-xs mt-3">
                        <span className="px-2 py-1 bg-[#21262d] rounded border border-[#30363d] text-gray-300">
                            {algorithms[currentAlgo].stable ? 'Stable' : 'Unstable'}
                        </span>
                        <span className="px-2 py-1 bg-[#21262d] rounded border border-[#30363d] text-gray-300">
                            {algorithms[currentAlgo].method}
                        </span>
                    </div>
                </div>

                <div className="hidden md:block bg-[#0d1117] p-3 rounded border border-[#30363d] font-mono text-xs text-gray-400 overflow-hidden">
                    <div className="flex justify-between items-center mb-1 border-b border-[#30363d] pb-1">
                        <span className="text-gray-500 uppercase tracking-wider text-[10px]">Logic</span>
                    </div>
                    <pre className="whitespace-pre-wrap leading-tight text-green-400/80">
                        {algorithms[currentAlgo].pseudo || "// Logic not available"}
                    </pre>
                </div>
              </div>

              <div className="bg-[#161b22] p-6 rounded-lg border border-[#30363d] min-h-[500px] flex flex-col justify-end">
                <div className="flex items-end justify-center gap-px h-[400px]" style={{ alignItems: 'flex-end' }}>
                  {array.map((value, idx) => {
                    const barHeight = (value / Math.max(...array)) * maxHeight;
                    return (
                      <div
                        key={idx}
                        className={`${getBarColor(idx)} rounded-t-sm`}
                        style={{
                          height: `${Math.max(barHeight, 2)}px`,
                          width: `${Math.max(2, 800 / array.length)}px`,
                        }}
                        title={`Value: ${value}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'spLsd' && (
          <div className="bg-[#161b22] p-8 rounded-lg border border-[#30363d] space-y-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3 text-white">
                A Predictive Framework for Base-n Radix Sort Optimization
              </h2>
              <p className="text-gray-400 mb-4 text-lg">Atharv Pandey, Lakshmanan Kuppusamy</p>
              <a href="https://arxiv.org/abs/2509.19021" target="_blank" rel="noopener noreferrer" 
                 className="inline-flex items-center gap-2 px-6 py-2 bg-[#21262d] border border-[#30363d] rounded-full text-orange-400 font-semibold hover:bg-[#30363d] transition-colors">
                Read on arXiv 
              </a>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="flex flex-col gap-8">
                <div className="bg-[#0d1117] p-6 rounded-xl border border-[#30363d]">
                    <h3 className="text-orange-500 font-bold text-xl mb-4 flex items-center gap-2">
                      <BookOpen size={20} /> Research Abstract
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm text-justify">
                        Sorting is a foundational primitive of computer science and optimizations in sorting subroutines can cascade into significant performance gains for high-throughput systems. In this paper, we analyze the inefficiencies of a non-comparison sorting algorithm, namely, Base-n Radix Sort (BNRS), specifically the ‘zero padding’ problem in skewed datasets. We develop an execution model, called, Stable Partitioning - Least Significant Digit Radix Sort (shortly, SP-LSD), an iterative least significant digit based pruning model designed to address this inefficiency. Based on this development, we derive the Radix Crossover Framework (RCF), an analytic three-point decision framework. The framework is established on the precondition of non-negative integers, which enables the derivation of three critical boundaries. First, the Asymptotic Crossover (k &lt; n<sup>log<sub>2</sub> n</sup>) defines when BNRS and SP-LSD can theoretically outperform the comparison sorting algorithms where k is the maximum value and n is the input size. Second, the Round-feasibility Crossover (k &gt; n²) defines when overhead cost of implemented model SP-LSD is amortized. Third, we derive Pruning Crossover parameterized by the ratio of random-access sorting cost to sequential partitioning cost. This model demonstrates that SP-LSD yields a net gain on skewed and uniform distributions over standard BNRS. The experimental results are consistent with the crossover boundaries, providing a deterministic roadmap for adaptive algorithm selection.
                    </p>
                </div>

                <div className="bg-[#0d1117] p-6 rounded-xl border border-[#30363d]">
                    <h3 className="text-blue-500 font-bold text-xl mb-4 flex items-center gap-2">
                      <Zap size={20} /> Benchmark Results (Execution Time)
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs whitespace-nowrap mb-4">
                        <thead className="bg-[#1e2329] text-gray-300">
                          <tr>
                            <th className="p-3 rounded-tl-lg">Input (N)</th>
                            <th className="p-3">Introsort</th>
                            <th className="p-3">AFS</th>
                            <th className="p-3">BNRS</th>
                            <th className="p-3 text-orange-400 rounded-tr-lg">SP-LSD</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-400 font-mono">
                          <tr className="border-b border-[#30363d]">
                            <td className="p-3 font-semibold text-white">1k</td>
                            <td className="p-3">40,657 ns</td>
                            <td className="p-3">137,911 ns</td>
                            <td className="p-3">200,452 ns</td>
                            <td className="p-3 text-orange-400 font-semibold">122,265 ns</td>
                          </tr>
                          <tr className="border-b border-[#30363d]">
                            <td className="p-3 font-semibold text-white">10k</td>
                            <td className="p-3">1,133,385 ns</td>
                            <td className="p-3">1,260,366 ns</td>
                            <td className="p-3">1,313,428 ns</td>
                            <td className="p-3 text-orange-400 font-semibold">887,678 ns</td>
                          </tr>
                          <tr className="border-b border-[#30363d]">
                            <td className="p-3 font-semibold text-white">100k</td>
                            <td className="p-3">14,636,518 ns</td>
                            <td className="p-3">13,725,100 ns</td>
                            <td className="p-3">13,829,398 ns</td>
                            <td className="p-3 text-orange-400 font-semibold">10,452,841 ns</td>
                          </tr>
                          <tr className="bg-[#1e2329]/50">
                            <td className="p-3 font-bold text-white rounded-bl-lg">1M</td>
                            <td className="p-3">173,054,556 ns</td>
                            <td className="p-3">137,778,640 ns</td>
                            <td className="p-3">154,112,030 ns</td>
                            <td className="p-3 text-orange-400 font-bold rounded-br-lg">105,962,703 ns</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <ul className="space-y-2 text-sm text-gray-300">
                        <li><strong className="text-white">vs. Introsort:</strong> <span className="text-green-400">1.63x faster</span> (Validates radix efficiency)</li>
                        <li><strong className="text-white">vs. BNRS:</strong> <span className="text-green-400">1.45x faster</span> (Proves partitioning overhead is amortized)</li>
                        <li><strong className="text-white">vs. AFS:</strong> <span className="text-green-400">1.30x faster</span> (Confirms iterative linear scanning superiority)</li>
                    </ul>
                </div>
              </div>

              <div className="flex flex-col gap-8">
                <div className="bg-[#0d1117] p-6 rounded-xl border border-[#30363d] h-full">
                    <h3 className="text-green-500 font-bold text-xl mb-4">Radix Crossover Framework (RCF)</h3>
                    <p className="text-gray-400 text-sm mb-6">
                      A parameterized threshold model for optimal algorithm selection.
                    </p>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-white font-semibold mb-2 border-b border-[#30363d] pb-1">1. Asymptotic Crossover</h4>
                        <p className="text-xs text-gray-400 mb-3">Defines when BNRS and SP-LSD theoretically outperform comparison sorting (k &lt; n<sup>log<sub>2</sub> n</sup>).</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-[#1e2329] text-gray-300">
                              <tr>
                                <th className="p-2">Datatype</th>
                                <th className="p-2">Bits</th>
                                <th className="p-2">Max (k<sub>max</sub>)</th>
                                <th className="p-2 text-green-400">Crossover (n &gt;)</th>
                              </tr>
                            </thead>
                            <tbody className="text-gray-400 font-mono">
                              <tr className="border-b border-[#30363d]">
                                <td className="p-2">Int</td>
                                <td className="p-2">32</td>
                                <td className="p-2">2<sup>31</sup> - 1</td>
                                <td className="p-2 text-green-400">47</td>
                              </tr>
                              <tr className="border-b border-[#30363d]">
                                <td className="p-2">Long Long</td>
                                <td className="p-2">64</td>
                                <td className="p-2">2<sup>63</sup> - 1</td>
                                <td className="p-2 text-green-400">245</td>
                              </tr>
                              <tr>
                                <td className="p-2">BigInt / UUID</td>
                                <td className="p-2">128</td>
                                <td className="p-2">2<sup>127</sup> - 1</td>
                                <td className="p-2 text-green-400">2,466</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-white font-semibold mb-2 border-b border-[#30363d] pb-1">2. Round-feasibility Crossover</h4>
                        <p className="text-xs text-gray-400 mb-3">Defines when overhead cost of implemented model SP-LSD is amortized (k &gt; n²).</p>
                      </div>

                      <div>
                        <h4 className="text-white font-semibold mb-2 border-b border-[#30363d] pb-1">3. Pruning Crossover</h4>
                        <p className="text-xs text-gray-400 mb-4">Parameterized by the ratio of random-access sorting cost to sequential partitioning cost (c = &alpha;/&beta;).</p>
                        
                        <div className="mb-6 pl-4 border-l-2 border-[#30363d]">
                          <h5 className="text-white font-medium text-sm mb-2">i. Skewed Model</h5>
                          <div className="flex items-center gap-3 font-mono text-xs bg-[#161b22] p-3 rounded mb-3 text-orange-300 overflow-x-auto">
                            <span>p &gt;</span>
                            <div className="flex flex-col items-center">
                              <span className="border-b border-orange-300/50 px-2 pb-1">R - 2</span>
                              <span className="px-2 pt-1">c(R - 1) + (R - 3)</span>
                            </div>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-center text-xs border-collapse">
                              <thead className="bg-[#1e2329] text-gray-300">
                                <tr>
                                  <th className="p-2 text-left">Rounds (R)</th>
                                  <th className="p-2">c = 1</th>
                                  <th className="p-2">c = 2</th>
                                  <th className="p-2">c = 3</th>
                                  <th className="p-2">c = 4</th>
                                  <th className="p-2">c = 5</th>
                                </tr>
                              </thead>
                              <tbody className="text-gray-400 font-mono">
                                <tr className="border-b border-[#30363d]">
                                  <td className="p-2 text-left">3</td>
                                  <td className="p-2">0.500</td>
                                  <td className="p-2">0.250</td>
                                  <td className="p-2">0.167</td>
                                  <td className="p-2">0.125</td>
                                  <td className="p-2">0.100</td>
                                </tr>
                                <tr className="border-b border-[#30363d]">
                                  <td className="p-2 text-left">8</td>
                                  <td className="p-2">0.500</td>
                                  <td className="p-2">0.316</td>
                                  <td className="p-2">0.231</td>
                                  <td className="p-2">0.182</td>
                                  <td className="p-2">0.150</td>
                                </tr>
                                <tr>
                                  <td className="p-2 text-left">32</td>
                                  <td className="p-2">0.500</td>
                                  <td className="p-2">0.330</td>
                                  <td className="p-2">0.246</td>
                                  <td className="p-2">0.197</td>
                                  <td className="p-2">0.163</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="pl-4 border-l-2 border-[#30363d]">
                          <h5 className="text-white font-medium text-sm mb-2">ii. Uniform Log Group</h5>
                          <div className="flex flex-wrap gap-4 mb-3">
                            <div className="flex items-center gap-3 font-mono text-xs bg-[#161b22] p-3 rounded text-blue-300">
                              <span>c &ge; 1 - </span>
                              <div className="flex flex-col items-center">
                                <span className="border-b border-blue-300/50 px-2 pb-1">2</span>
                                <span className="px-2 pt-1">R(R - 1)</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-xs bg-[#161b22] p-3 rounded text-pink-300">
                              <span>R<sub>max</sub>(c) = 1 + &radic;(1 + 8((1-c)/2))</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-[10px] border-collapse">
                                <thead className="bg-[#1e2329] text-gray-300">
                                  <tr>
                                    <th className="p-2">Rounds</th>
                                    <th className="p-2">Min. Cost (c)</th>
                                  </tr>
                                </thead>
                                <tbody className="text-gray-400 font-mono">
                                  <tr className="border-b border-[#30363d]"><td className="p-2">3</td><td className="p-2">0.667</td></tr>
                                  <tr className="border-b border-[#30363d]"><td className="p-2">8</td><td className="p-2">0.964</td></tr>
                                  <tr><td className="p-2">32</td><td className="p-2">0.998</td></tr>
                                </tbody>
                              </table>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-[10px] border-collapse">
                                <thead className="bg-[#1e2329] text-gray-300">
                                  <tr>
                                    <th className="p-2">Cost (c)</th>
                                    <th className="p-2">Max (R &lt;)</th>
                                  </tr>
                                </thead>
                                <tbody className="text-gray-400 font-mono">
                                  <tr className="border-b border-[#30363d]"><td className="p-2">0.95</td><td className="p-2">6.85</td></tr>
                                  <tr className="border-b border-[#30363d]"><td className="p-2">0.80</td><td className="p-2">3.70</td></tr>
                                  <tr><td className="p-2">0.67</td><td className="p-2">3.01</td></tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="text-white font-bold text-2xl mb-6 text-center">Performance Visualizations</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
                  <img src="/line-graph.png" alt="Input Size vs Execution Time Line Graph" className="w-full h-auto rounded" />
                </div>
                <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
                  <img src="/repetitions-graph.png" alt="Input Size vs Repetitions Graph" className="w-full h-auto rounded" />
                </div>
                <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
                  <img src="/bar-chart.png" alt="Execution Time Sorted by Performance Bar Chart" className="w-full h-auto rounded" />
                </div>
                <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
                  <img src="/speedup-graph.png" alt="Speedup Relative to SP-LSD Graph" className="w-full h-auto rounded" />
                </div>    
              </div>
            </div>

          </div>
        )}

        {activeTab === 'algorithms' && (
          <div className="bg-[#161b22] p-8 rounded-lg border border-[#30363d]">
            <h2 className="text-2xl font-bold mb-6 text-white">Algorithm Library</h2>
            <div className="grid md:grid-cols-3 gap-4">
                {Object.entries(algorithms).map(([key, algo]) => (
                    <div key={key} onClick={() => { setCurrentAlgo(key); setActiveTab('visualizer'); }} 
                         className="p-4 bg-[#0d1117] rounded border border-[#30363d] hover:border-orange-500 cursor-pointer transition-colors group">
                        <h3 className="text-white font-bold group-hover:text-orange-500 transition-colors">{algo.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">{algo.category}</p>
                    </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SortingVisualizer;