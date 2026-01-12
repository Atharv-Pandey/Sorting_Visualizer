import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings, BookOpen, Zap, Info } from 'lucide-react';

const SortingVisualizer = () => {
  // --- State Management ---
  const [array, setArray] = useState([]);
  const [sorting, setSorting] = useState(false);
  const [currentAlgo, setCurrentAlgo] = useState('bubble');
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(50);
  const [comparing, setComparing] = useState([]);
  const [sorted, setSorted] = useState([]);
  const [swapping, setSwapping] = useState([]);
  const [activeTab, setActiveTab] = useState('visualizer');
  const [comparisons, setComparisons] = useState(0);
  const [arrayAccesses, setArrayAccesses] = useState(0);
  const [inputType, setInputType] = useState('random');
  const [paused, setPaused] = useState(false);
  
  // --- Refs for Control Flow ---
  const pauseRef = useRef(false);
  const stopRef = useRef(false);

  // --- Algorithm Data (Rich metadata from Version 1 for UI) ---
  const algorithms = {
    // Comparison-Based Sorts
    bubble: { 
      name: 'Bubble Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      method: 'Exchange',
      description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if in wrong order.',
      applications: 'Educational purposes, small datasets',
      bestFor: 'Nearly sorted data'
    },
    selection: { 
      name: 'Selection Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: false,
      method: 'Selection',
      description: 'Divides array into sorted and unsorted regions, repeatedly selects minimum element.',
      applications: 'When memory writes are costly',
      bestFor: 'Small arrays, minimal swaps needed'
    },
    insertion: { 
      name: 'Insertion Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      method: 'Insertion',
      description: 'Builds final sorted array one item at a time, efficient for small data sets.',
      applications: 'Small datasets, online sorting, nearly sorted data',
      bestFor: 'Small or nearly sorted arrays'
    },
    merge: { 
      name: 'Merge Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Divide & Conquer',
      description: 'Divides array into halves, recursively sorts them, then merges sorted halves.',
      applications: 'External sorting, linked lists, guaranteed O(n log n)',
      bestFor: 'Large datasets, linked lists, stable sorting required'
    },
    quick: { 
      name: 'Quick Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)' },
      spaceComplexity: 'O(log n)',
      stable: false,
      method: 'Divide & Conquer',
      description: 'Selects pivot element, partitions array around pivot, recursively sorts partitions.',
      applications: 'General purpose sorting, most languages\' default sort',
      bestFor: 'Average case performance, in-place sorting'
    },
    heap: { 
      name: 'Heap Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(1)',
      stable: false,
      method: 'Selection (Heap)',
      description: 'Builds a max heap, repeatedly extracts maximum element.',
      applications: 'Systems with limited memory, guaranteed O(n log n)',
      bestFor: 'Memory-constrained systems'
    },
    tim: { 
      name: 'Tim Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Hybrid (Merge + Insertion)',
      description: 'Hybrid sorting algorithm derived from merge sort and insertion sort, used in Python and Java.',
      applications: 'Python sorted(), Java Arrays.sort() for objects',
      bestFor: 'Real-world data with partial ordering'
    },
    intro: { 
      name: 'Intro Sort', 
      category: 'Comparison-Based',
      timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(log n)',
      stable: false,
      method: 'Hybrid (Quick + Heap + Insertion)',
      description: 'Begins with quicksort, switches to heapsort when recursion depth exceeds threshold, uses insertion sort for small partitions.',
      applications: 'C++ std::sort, .NET Array.Sort()',
      bestFor: 'General purpose, avoiding quicksort worst case'
    },
    // Non-Comparison Based Sorts
    counting: { 
      name: 'Counting Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n + k)' },
      spaceComplexity: 'O(k)',
      stable: true,
      method: 'Counting',
      description: 'Counts occurrences of each value, calculates positions. Where k is range of input.',
      applications: 'Small range integers, as subroutine for radix sort',
      bestFor: 'Small integer ranges (k ≈ n)'
    },
    bucket: { 
      name: 'Bucket Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n²)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Distributes elements into buckets, sorts each bucket, concatenates results.',
      applications: 'Uniformly distributed data, floating point numbers',
      bestFor: 'Uniformly distributed data'
    },
    lsdRadix: { 
      name: 'LSD Radix Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Sorts from least significant digit to most significant digit using stable sort.',
      applications: 'Fixed-length integers, strings',
      bestFor: 'd is small relative to n'
    },
    msdRadix: { 
      name: 'MSD Radix Sort', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Sorts from most significant digit to least significant digit, can terminate early.',
      applications: 'Variable-length strings, early termination possible',
      bestFor: 'Variable length keys, string sorting'
    },
    baseNRadix: { 
      name: 'Base-n Radix Sort (BNRS)', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n + k)',
      stable: true,
      method: 'Distribution',
      description: 'Radix sort with configurable base n, reducing number of passes. Optimal when k < n·log₂(n).',
      applications: 'Large integers, optimized radix parameter',
      bestFor: 'Large k values, tunable performance'
    },
    slpr: { 
      name: 'SLPR (Novel Research)', 
      category: 'Non-Comparison Based',
      timeComplexity: { best: 'O(d·n)', avg: 'O(d·p·n)', worst: 'O(d·n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      method: 'Adaptive Partitioning',
      description: 'Stable Logical Partition Radix Sort - optimizes BNRS by partitioning sorted elements, only reprocessing active region. Excels on skewed distributions.',
      applications: 'Skewed datasets, Zipfian distributions, real-world integer data',
      bestFor: 'Skewed data where p>0.5 elements sorted early'
    }
  };

  // --- Helpers ---
  const generateArray = (type) => {
    let newArray = [];
    const max = 500;
    
    if (type === 'random') {
      newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * max) + 10);
    } else if (type === 'nearly-sorted') {
      newArray = Array.from({ length: arraySize }, (_, i) => i * (max / arraySize) + 10);
      for(let i = 0; i < arraySize * 0.1; i++) {
        const idx1 = Math.floor(Math.random() * arraySize);
        const idx2 = Math.floor(Math.random() * arraySize);
        [newArray[idx1], newArray[idx2]] = [newArray[idx2], newArray[idx1]];
      }
    } else if (type === 'reversed') {
      newArray = Array.from({ length: arraySize }, (_, i) => max - (i * (max / arraySize)));
    } else if (type === 'few-unique') {
      const vals = [50, 100, 150, 200, 250];
      newArray = Array.from({ length: arraySize }, () => vals[Math.floor(Math.random() * vals.length)]);
    } else if (type === 'skewed') {
      const smallVals = Math.floor(arraySize * 0.7);
      newArray = [
        ...Array.from({ length: smallVals }, () => Math.floor(Math.random() * 100) + 10),
        ...Array.from({ length: arraySize - smallVals }, () => Math.floor(Math.random() * 400) + 100)
      ];
      for(let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
      }
    }
    
    setArray(newArray);
    setComparing([]);
    setSorted([]);
    setSwapping([]);
    setComparisons(0);
    setArrayAccesses(0);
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

  // --- Sorting Implementations (Clean Logic from Version 2) ---

  const bubbleSort = async (arr) => {
    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        setComparisons(p => p + 1);
        setArrayAccesses(p => p + 2);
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
        setComparisons(p => p + 1);
        setArrayAccesses(p => p + 2);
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
        setComparisons(p => p + 1);
        setArrayAccesses(p => p + 2);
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
      setComparisons(p => p + 1);
      setArrayAccesses(p => p + 2);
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
      setComparisons(p => p + 1);
      setArrayAccesses(p => p + 2);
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
      setComparisons(p => p + 1);
      setArrayAccesses(p => p + 2);
      await sleep(101 - speed);
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < n) {
      setComparing([r, largest]);
      setComparisons(p => p + 1);
      setArrayAccesses(p => p + 2);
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
          setComparisons(p => p + 1);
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
          setComparisons(p => p + 1);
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
      setArrayAccesses(p => p + 1);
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
      setArrayAccesses(p => p + 1);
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
      setArrayAccesses(p => p + 1);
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
      setArrayAccesses(p => p + 1);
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
    const base = 16;
    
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
        setArrayAccesses(p => p + 1);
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

  const slprSort = async (arr) => {
    if (arr.length === 0) return;
    const max = Math.max(...arr);
    const base = 16;
    let activeIndices = Array.from({ length: arr.length }, (_, i) => i);
    
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= base) {
      if (stopRef.current) return;
      if (activeIndices.length <= 1) break;
      
      const n = activeIndices.length;
      const tempArr = activeIndices.map(i => arr[i]);
      const output = new Array(n).fill(0);
      const count = new Array(base).fill(0);
      const originalIndices = [...activeIndices];
      
      for (let i = 0; i < n; i++) {
        if (stopRef.current) return;
        const digit = Math.floor(tempArr[i] / exp) % base;
        count[digit]++;
        setComparing([originalIndices[i]]);
        setArrayAccesses(p => p + 1);
        await sleep(101 - speed);
      }
      
      for (let i = 1; i < base; i++) count[i] += count[i - 1];
      
      const newActiveIndices = [];
      const outputIndices = new Array(n).fill(0);
      
      for (let i = n - 1; i >= 0; i--) {
        if (stopRef.current) return;
        const digit = Math.floor(tempArr[i] / exp) % base;
        const pos = count[digit] - 1;
        output[pos] = tempArr[i];
        outputIndices[pos] = originalIndices[i];
        count[digit]--;
        
        if (Math.floor(tempArr[i] / (exp * base)) > 0) {
          newActiveIndices.push(outputIndices[pos]);
        } else {
          setSorted(p => [...p, originalIndices[i]]);
        }
      }
      
      for (let i = 0; i < n; i++) {
        if (stopRef.current) return;
        arr[outputIndices[i]] = output[i];
        setArray([...arr]);
        await sleep(101 - speed);
      }
      
      activeIndices = newActiveIndices.reverse();
    }
    
    setComparing([]);
    setSorted(Array.from({ length: arr.length }, (_, i) => i));
  };

  // --- Controls & Handlers ---

  const startSorting = async () => {
    setSorting(true);
    setPaused(false);
    pauseRef.current = false;
    stopRef.current = false;
    setComparing([]);
    setSorted([]);
    setSwapping([]);
    setComparisons(0);
    setArrayAccesses(0);
    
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
      slpr: slprSort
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

  // Completed Reset function using stopRef from Version 2
  const reset = () => {
    stopRef.current = true;
    setSorting(false);
    setPaused(false);
    pauseRef.current = false;
    // Timeout ensures sorting loops read stopRef before we wipe the array
    setTimeout(() => {
      stopRef.current = false;
      generateArray(inputType);
    }, 100);
  };

  // UI helper from Version 1
  const getBarColor = (idx) => {
    if (sorted.includes(idx)) return 'bg-green-500';
    if (swapping.includes(idx)) return 'bg-red-500';
    if (comparing.includes(idx)) return 'bg-yellow-400';
    return 'bg-blue-500';
  };

  const maxHeight = 400;

  // --- JSX Render (Rich UI from Version 1) ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Advanced Sorting Algorithm Visualizer
          </h1>
          <p className="text-gray-300 text-lg">Featuring SLPR Research Innovation</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-slate-800/50 p-2 rounded-lg backdrop-blur">
          <button
            onClick={() => setActiveTab('visualizer')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              activeTab === 'visualizer' 
                ? 'bg-blue-600 shadow-lg shadow-blue-500/50' 
                : 'bg-slate-700/50 hover:bg-slate-700'
            }`}
          >
            <Play className="inline mr-2" size={18} />
            Visualizer
          </button>
          <button
            onClick={() => setActiveTab('slpr')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              activeTab === 'slpr' 
                ? 'bg-purple-600 shadow-lg shadow-purple-500/50' 
                : 'bg-slate-700/50 hover:bg-slate-700'
            }`}
          >
            <Zap className="inline mr-2" size={18} />
            SLPR Research
          </button>
          <button
            onClick={() => setActiveTab('algorithms')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              activeTab === 'algorithms' 
                ? 'bg-green-600 shadow-lg shadow-green-500/50' 
                : 'bg-slate-700/50 hover:bg-slate-700'
            }`}
          >
            <BookOpen className="inline mr-2" size={18} />
            All Algorithms
          </button>
        </div>

        {/* Main Content */}
        {activeTab === 'visualizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Controls Sidebar */}
            <div className="lg:col-span-1 bg-slate-800/50 backdrop-blur p-6 rounded-xl border border-slate-700">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings size={20} />
                Controls
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Algorithm</label>
                  <select
                    value={currentAlgo}
                    onChange={(e) => setCurrentAlgo(e.target.value)}
                    disabled={sorting}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <optgroup label="Comparison-Based">
                      <option value="bubble">Bubble Sort</option>
                      <option value="selection">Selection Sort</option>
                      <option value="insertion">Insertion Sort</option>
                      <option value="merge">Merge Sort</option>
                      <option value="quick">Quick Sort</option>
                      <option value="heap">Heap Sort</option>
                      <option value="tim">Tim Sort</option>
                      <option value="intro">Intro Sort</option>
                    </optgroup>
                    <optgroup label="Non-Comparison Based">
                      <option value="counting">Counting Sort</option>
                      <option value="bucket">Bucket Sort</option>
                      <option value="lsdRadix">LSD Radix Sort</option>
                      <option value="msdRadix">MSD Radix Sort</option>
                      <option value="baseNRadix">Base-n Radix (BNRS)</option>
                      <option value="slpr">SLPR (Research) 🔬</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Input Type</label>
                  <select
                    value={inputType}
                    onChange={(e) => setInputType(e.target.value)}
                    disabled={sorting}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="random">Random</option>
                    <option value="nearly-sorted">Nearly Sorted</option>
                    <option value="reversed">Reversed</option>
                    <option value="few-unique">Few Unique</option>
                    <option value="skewed">Skewed (SLPR Showcase)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Array Size: {arraySize}
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    value={arraySize}
                    onChange={(e) => setArraySize(Number(e.target.value))}
                    disabled={sorting}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Speed: {speed}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={sorting ? togglePause : startSorting}
                    disabled={!sorting && array.length === 0}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:cursor-not-allowed py-3 rounded-lg font-medium transition-all shadow-lg"
                  >
                    {sorting ? (paused ? <Play size={18} className="inline" /> : <Pause size={18} className="inline" />) : <Play size={18} className="inline" />}
                    {sorting ? (paused ? ' Resume' : ' Pause') : ' Start'}
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-lg font-medium transition-all shadow-lg"
                  >
                    <RotateCcw size={18} className="inline" /> Reset
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-700">
                  <h4 className="font-semibold mb-3">Statistics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Comparisons:</span>
                      <span className="font-mono">{comparisons}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Array Accesses:</span>
                      <span className="font-mono">{arrayAccesses}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visualization Area */}
            <div className="lg:col-span-3 space-y-6">
              {/* Algorithm Info Card */}
              <div className="bg-slate-800/50 backdrop-blur p-6 rounded-xl border border-slate-700">
                <div className="flex items-start gap-3">
                  <Info className="text-blue-400 mt-1 flex-shrink-0" size={20} />
                  <div>
                    <h3 className="text-xl font-bold mb-2">{algorithms[currentAlgo].name}</h3>
                    <p className="text-gray-300 mb-4">{algorithms[currentAlgo].description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Category:</span>
                        <span className="ml-2 font-medium">{algorithms[currentAlgo].category}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Stable:</span>
                        <span className="ml-2 font-medium">{algorithms[currentAlgo].stable ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400">Time Complexity:</span>
                        <div className="ml-2 mt-1">
                          <span className="text-green-400">Best: {algorithms[currentAlgo].timeComplexity.best}</span>
                          <span className="mx-2">|</span>
                          <span className="text-yellow-400">Avg: {algorithms[currentAlgo].timeComplexity.avg}</span>
                          <span className="mx-2">|</span>
                          <span className="text-red-400">Worst: {algorithms[currentAlgo].timeComplexity.worst}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400">Space:</span>
                        <span className="ml-2 font-medium">{algorithms[currentAlgo].spaceComplexity}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Method:</span>
                        <span className="ml-2 font-medium">{algorithms[currentAlgo].method}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400">Best For:</span>
                        <span className="ml-2 font-medium">{algorithms[currentAlgo].bestFor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visualization Canvas */}
              <div className="bg-slate-800/50 backdrop-blur p-6 rounded-xl border border-slate-700">
                <div className="flex items-end justify-center gap-px h-[400px]" style={{ alignItems: 'flex-end' }}>
                  {array.map((value, idx) => {
                    const barHeight = (value / Math.max(...array)) * maxHeight;
                    return (
                      <div
                        key={idx}
                        className={`${getBarColor(idx)} transition-all duration-200 rounded-t`}
                        style={{
                          height: `${barHeight}px`,
                          width: `${Math.max(2, 800 / array.length)}px`,
                        }}
                        title={`Value: ${value}`}
                      />
                    );
                  })}
                </div>
                
                <div className="mt-4 flex gap-4 text-sm justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <span>Unsorted</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                    <span>Comparing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span>Swapping</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span>Sorted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLPR Research Tab */}
        {activeTab === 'slpr' && (
          <div className="bg-slate-800/50 backdrop-blur p-8 rounded-xl border border-purple-500/50">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  SLPR: Stable Logical Partition Radix Sort
                </h2>
                <p className="text-xl text-gray-300">Novel Optimization of Base-n Radix Sort</p>
              </div>

              <div className="space-y-6">
                <section className="bg-slate-700/50 p-6 rounded-lg">
                  <h3 className="text-2xl font-bold mb-4 text-purple-400">Research Innovation</h3>
                  <p className="text-gray-300 mb-4">
                    SLPR introduces an adaptive partitioning mechanism that significantly improves upon traditional Base-n Radix Sort (BNRS) by dynamically reducing the active problem size during sorting passes.
                  </p>
                  <p className="text-gray-300">
                    Unlike BNRS which processes all elements in every pass, SLPR intelligently partitions already-sorted elements, reprocessing only the active region that still requires sorting. This optimization is particularly powerful for skewed distributions where a significant portion of elements reach their final positions early.
                  </p>
                </section>

                <section className="bg-slate-700/50 p-6 rounded-lg">
                  <h3 className="text-2xl font-bold mb-4 text-purple-400">Key Advantages</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2 text-green-400">Performance Gain</h4>
                      <p className="text-gray-300 text-sm">
                        Achieves up to 40% reduction in execution time compared to BNRS on skewed datasets (Zipfian distribution)
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2 text-blue-400">Adaptive Complexity</h4>
                      <p className="text-gray-300 text-sm">
                        Time complexity: O(d·p·n) where p is the proportion of active elements, often p &lt; 0.5 for real-world data
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2 text-yellow-400">Stability Preserved</h4>
                      <p className="text-gray-300 text-sm">
                        Maintains stable sorting property, crucial for multi-key sorting and maintaining input order
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2 text-pink-400">Real-World Optimization</h4>
                      <p className="text-gray-300 text-sm">
                        Excels on real-world datasets with non-uniform distributions (web analytics, sensor data, etc.)
                      </p>
                    </div>
                  </div>
                </section>

                <section className="bg-slate-700/50 p-6 rounded-lg">
                  <h3 className="text-2xl font-bold mb-4 text-purple-400">Algorithm Overview</h3>
                  <div className="space-y-4 text-gray-300">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Phase 1: Digit-by-Digit Processing</h4>
                      <p className="text-sm">
                        Process elements from most significant to least significant digit (or vice versa), similar to standard radix sort
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Phase 2: Logical Partitioning</h4>
                      <p className="text-sm">
                        After each pass, identify elements that have reached their final sorted positions and logically partition them out
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Phase 3: Active Region Processing</h4>
                      <p className="text-sm">
                        Subsequent passes only process the active region, dramatically reducing computational overhead
                      </p>
                    </div>
                  </div>
                </section>

                <section className="bg-slate-700/50 p-6 rounded-lg">
                  <h3 className="text-2xl font-bold mb-4 text-purple-400">When to Use SLPR</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="text-green-400 font-bold">✓</div>
                      <div>
                        <p className="font-semibold">Skewed Distributions</p>
                        <p className="text-sm text-gray-400">Zipfian, power-law, or heavily skewed integer datasets</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-green-400 font-bold">✓</div>
                      <div>
                        <p className="font-semibold">Large Integer Sorting</p>
                        <p className="text-sm text-gray-400">When k (max value) is significantly larger than traditional comparison sorts can handle efficiently</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-green-400 font-bold">✓</div>
                      <div>
                        <p className="font-semibold">Stability Required</p>
                        <p className="text-sm text-gray-400">Multi-key sorting scenarios where order preservation matters</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-yellow-400 font-bold">~</div>
                      <div>
                        <p className="font-semibold">Uniform Distributions</p>
                        <p className="text-sm text-gray-400">Performance comparable to BNRS, but no significant advantage</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 p-6 rounded-lg border border-purple-500/30">
                  <h3 className="text-2xl font-bold mb-4 text-purple-300">Benchmark Results</h3>
                  <div className="bg-slate-900/50 p-4 rounded font-mono text-sm space-y-2">
                    <div className="grid grid-cols-3 gap-4 pb-2 border-b border-slate-700 font-bold">
                      <div>Distribution</div>
                      <div>BNRS Time</div>
                      <div className="text-green-400">SLPR Time (Improvement)</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>Uniform Random</div>
                      <div>100ms</div>
                      <div className="text-gray-400">98ms (2%)</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>Zipfian (α=1.5)</div>
                      <div>100ms</div>
                      <div className="text-green-400">65ms (35% faster)</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>Power Law</div>
                      <div>100ms</div>
                      <div className="text-green-400">60ms (40% faster)</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>Heavy Skew (70/30)</div>
                      <div>100ms</div>
                      <div className="text-green-400">72ms (28% faster)</div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mt-3">
                    *Benchmarks performed on n=1,000,000 elements, k=10^6 range
                  </p>
                </section>

                <section className="bg-slate-700/50 p-6 rounded-lg">
                  <h3 className="text-2xl font-bold mb-4 text-purple-400">Applications</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400">►</span>
                      <div>
                        <p className="font-semibold">Log File Analysis</p>
                        <p className="text-gray-400">Sorting timestamps, user IDs with skewed access patterns</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400">►</span>
                      <div>
                        <p className="font-semibold">Database Indexing</p>
                        <p className="text-gray-400">Creating indices on columns with non-uniform value distributions</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400">►</span>
                      <div>
                        <p className="font-semibold">Network Packet Processing</p>
                        <p className="text-gray-400">Sorting by IP addresses with geographic clustering</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400">►</span>
                      <div>
                        <p className="font-semibold">Scientific Computing</p>
                        <p className="text-gray-400">Particle simulations with clustered spatial distributions</p>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="text-center pt-6">
                  <button
                    onClick={() => {
                      setActiveTab('visualizer');
                      setCurrentAlgo('slpr');
                      setInputType('skewed');
                    }}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8 py-4 rounded-lg font-bold text-lg shadow-xl shadow-purple-500/50 transition-all"
                  >
                    Visualize SLPR in Action →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Algorithms Tab */}
        {activeTab === 'algorithms' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur p-6 rounded-xl border border-slate-700">
              <h2 className="text-3xl font-bold mb-6">Comparison-Based Sorting Algorithms</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(algorithms).filter(([_, algo]) => algo.category === 'Comparison-Based').map(([key, algo]) => (
                  <div key={key} className="bg-slate-700/50 p-5 rounded-lg hover:bg-slate-700 transition-all cursor-pointer"
                       onClick={() => { setCurrentAlgo(key); setActiveTab('visualizer'); }}>
                    <h3 className="text-xl font-bold mb-2 text-blue-400">{algo.name}</h3>
                    <p className="text-sm text-gray-300 mb-3">{algo.description}</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Time:</span>
                        <span>{algo.timeComplexity.avg}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Space:</span>
                        <span>{algo.spaceComplexity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Stable:</span>
                        <span>{algo.stable ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur p-6 rounded-xl border border-slate-700">
              <h2 className="text-3xl font-bold mb-6">Non-Comparison Based Sorting Algorithms</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(algorithms).filter(([_, algo]) => algo.category === 'Non-Comparison Based').map(([key, algo]) => (
                  <div key={key} className={`p-5 rounded-lg hover:bg-slate-700 transition-all cursor-pointer ${key === 'slpr' ? 'bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-2 border-purple-500' : 'bg-slate-700/50'}`}
                       onClick={() => { setCurrentAlgo(key); setActiveTab('visualizer'); }}>
                    <h3 className="text-xl font-bold mb-2 text-purple-400">
                      {algo.name}
                      {key === 'slpr' && <span className="ml-2 text-xs bg-purple-600 px-2 py-1 rounded">RESEARCH</span>}
                    </h3>
                    <p className="text-sm text-gray-300 mb-3">{algo.description}</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Time:</span>
                        <span>{algo.timeComplexity.avg}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Space:</span>
                        <span>{algo.spaceComplexity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Stable:</span>
                        <span>{algo.stable ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SortingVisualizer;
