import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';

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
  const [comparisons, setComparisons] = useState(0);
  const [arrayAccesses, setArrayAccesses] = useState(0);
  const [inputType, setInputType] = useState('random');
  const [paused, setPaused] = useState(false);
  
  const pauseRef = useRef(false);
  const stopRef = useRef(false);

  const algorithms = {
    bubble: { name: 'Bubble Sort', category: 'Comparison', time: 'O(n²)', space: 'O(1)', stable: true, desc: 'Repeatedly compares adjacent elements and swaps them if in wrong order.' },
    selection: { name: 'Selection Sort', category: 'Comparison', time: 'O(n²)', space: 'O(1)', stable: false, desc: 'Repeatedly selects minimum element from unsorted portion.' },
    insertion: { name: 'Insertion Sort', category: 'Comparison', time: 'O(n²)', space: 'O(1)', stable: true, desc: 'Builds sorted array one item at a time.' },
    merge: { name: 'Merge Sort', category: 'Comparison', time: 'O(n log n)', space: 'O(n)', stable: true, desc: 'Divides array, sorts halves, then merges them.' },
    quick: { name: 'Quick Sort', category: 'Comparison', time: 'O(n log n)', space: 'O(log n)', stable: false, desc: 'Partitions array around pivot and recursively sorts.' },
    heap: { name: 'Heap Sort', category: 'Comparison', time: 'O(n log n)', space: 'O(1)', stable: false, desc: 'Builds max heap and repeatedly extracts maximum.' },
    tim: { name: 'Tim Sort', category: 'Comparison', time: 'O(n log n)', space: 'O(n)', stable: true, desc: 'Hybrid merge + insertion sort used in Python.' },
    intro: { name: 'Intro Sort', category: 'Comparison', time: 'O(n log n)', space: 'O(log n)', stable: false, desc: 'Hybrid quick + heap sort used in C++.' },
    counting: { name: 'Counting Sort', category: 'Non-Comparison', time: 'O(n+k)', space: 'O(k)', stable: true, desc: 'Counts occurrences and calculates positions.' },
    bucket: { name: 'Bucket Sort', category: 'Non-Comparison', time: 'O(n+k)', space: 'O(n)', stable: true, desc: 'Distributes elements into buckets and sorts each.' },
    lsdRadix: { name: 'LSD Radix', category: 'Non-Comparison', time: 'O(d·n)', space: 'O(n)', stable: true, desc: 'Sorts by least significant digit first.' },
    msdRadix: { name: 'MSD Radix', category: 'Non-Comparison', time: 'O(d·n)', space: 'O(n)', stable: true, desc: 'Sorts by most significant digit first.' },
    baseNRadix: { name: 'Base-N Radix', category: 'Non-Comparison', time: 'O(d·n)', space: 'O(n)', stable: true, desc: 'Radix sort with configurable base.' },
    slpr: { name: 'SLPR', category: 'Non-Comparison', time: 'O(d·p·n)', space: 'O(n)', stable: true, desc: 'Adaptive radix sort with logical partitioning.' }
  };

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
    try { await bubbleSort(arrCopy); } catch (e) { console.error(e); }
    setSorting(false);
  };

  const togglePause = () => {
    setPaused(!paused);
    pauseRef.current = !pauseRef.current;
  };

  const reset = () => {
    setSorting(false);
    setPaused(false);
    pauseRef.current = false;
    stopRef.current = true;
    setTimeout(() => generateArray(inputType), 100);
  };

  const getBarColor = (idx) => {
    if (sorted.includes(idx)) return 'bg-orange-500';
    if (swapping.includes(idx)) return 'bg-red-500';
    if (comparing.includes(idx)) return 'bg-orange-300';
    return 'bg-zinc-700';
  };

  const maxVal = Math.max(...array, 1);

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2">Sorting Algorithm Visualizer</h1>
          <p className="text-zinc-400">Featuring SLPR Research</p>
        </div>

        <div className="flex gap-2 mb-6">
          {['visualizer', 'slpr', 'algorithms'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded transition ${activeTab === tab ? 'bg-orange-600' : 'bg-zinc-800 hover:bg-zinc-700'}`}>
              {tab === 'visualizer' ? 'Visualizer' : tab === 'slpr' ? 'SLPR Research' : 'Algorithms'}
            </button>
          ))}
        </div>

        {activeTab === 'visualizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 p-4 rounded space-y-4">
              <h3 className="text-lg font-bold">Controls</h3>
              
              <div>
                <label className="block text-sm mb-2 text-zinc-400">Algorithm</label>
                <select value={currentAlgo} onChange={(e) => setCurrentAlgo(e.target.value)} disabled={sorting}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm">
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
                    <option value="lsdRadix">LSD Radix</option>
                    <option value="msdRadix">MSD Radix</option>
                    <option value="baseNRadix">Base-N Radix</option>
                    <option value="slpr">SLPR (Research)</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-zinc-400">Input Type</label>
                <select value={inputType} onChange={(e) => setInputType(e.target.value)} disabled={sorting}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm">
                  <option value="random">Random</option>
                  <option value="nearly-sorted">Nearly Sorted</option>
                  <option value="reversed">Reversed</option>
                  <option value="few-unique">Few Unique</option>
                  <option value="skewed">Skewed (SLPR)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-zinc-400">Size: {arraySize}</label>
                <input type="range" min="10" max="200" value={arraySize} onChange={(e) => setArraySize(Number(e.target.value))}
                  disabled={sorting} className="w-full" />
              </div>

              <div>
                <label className="block text-sm mb-2 text-zinc-400">Speed: {speed}</label>
                <input type="range" min="1" max="100" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full" />
              </div>

              <div className="flex gap-2">
                <button onClick={sorting ? togglePause : startSorting}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 py-3 rounded font-medium transition flex items-center justify-center gap-2">
                  {sorting ? (paused ? <><Play size={18} /> Resume</> : <><Pause size={18} /> Pause</>) : <><Play size={18} /> Start</>}
                </button>
                <button onClick={reset} className="flex-1 bg-zinc-700 hover:bg-zinc-600 py-3 rounded font-medium transition flex items-center justify-center gap-2">
                  <RotateCcw size={18} /> Reset
                </button>
              </div>

              <div className="pt-4 border-t border-zinc-800">
                <h4 className="font-semibold mb-3">Statistics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Comparisons:</span>
                    <span className="font-mono text-orange-400">{comparisons}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Accesses:</span>
                    <span className="font-mono text-orange-400">{arrayAccesses}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-4">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded">
                <h3 className="text-xl font-bold mb-2">{algorithms[currentAlgo].name}</h3>
                <p className="text-zinc-400 mb-4 text-sm">{algorithms[currentAlgo].desc}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-zinc-400">Time:</span> <span className="ml-2 text-orange-400 font-mono">{algorithms[currentAlgo].time}</span></div>
                  <div><span className="text-zinc-400">Space:</span> <span className="ml-2 text-orange-400 font-mono">{algorithms[currentAlgo].space}</span></div>
                  <div><span className="text-zinc-400">Stable:</span> <span className="ml-2">{algorithms[currentAlgo].stable ? 'Yes' : 'No'}</span></div>
                  <div><span className="text-zinc-400">Type:</span> <span className="ml-2">{algorithms[currentAlgo].category}</span></div>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded">
                <div className="flex items-end justify-center gap-px h-96">
                  {array.map((value, idx) => (
                    <div key={idx} className={`${getBarColor(idx)} transition-all duration-200 rounded-t`}
                      style={{ height: `${(value / maxVal) * 384}px`, width: `${Math.max(2, 800 / array.length)}px` }} />
                  ))}
                </div>
                
                <div className="mt-4 flex gap-4 text-sm justify-center">
                  <div className="flex items-center gap-2"><div className="w-4 h-4 bg-zinc-700 rounded"></div><span>Unsorted</span></div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 bg-orange-300 rounded"></div><span>Comparing</span></div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-500 rounded"></div><span>Swapping</span></div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 bg-orange-500 rounded"></div><span>Sorted</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'slpr' && (
          <div className="bg-zinc-900 border border-orange-600 p-8 rounded">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold mb-3 text-orange-500">SLPR: Stable Logical Partition Radix Sort</h2>
                <p className="text-xl text-zinc-300">Novel Optimization of Base-n Radix Sort</p>
              </div>

              <div className="space-y-6">
                <div className="bg-zinc-800 p-6 rounded">
                  <h3 className="text-2xl font-bold mb-4 text-orange-400">Research Innovation</h3>
                  <p className="text-zinc-300 mb-4">
                    SLPR introduces adaptive partitioning to significantly improve upon traditional Base-n Radix Sort by dynamically reducing the active problem size during sorting passes.
                  </p>
                  <p className="text-zinc-300">
                    Unlike BNRS which processes all elements in every pass, SLPR intelligently partitions already-sorted elements, reprocessing only the active region. This optimization excels on skewed distributions where many elements reach final positions early.
                  </p>
                </div>

                <div className="bg-zinc-800 p-6 rounded">
                  <h3 className="text-2xl font-bold mb-4 text-orange-400">Key Advantages</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-zinc-900 p-4 rounded border border-zinc-700">
                      <h4 className="font-semibold text-lg mb-2 text-orange-400">Performance</h4>
                      <p className="text-zinc-300 text-sm">Up to 40% faster than BNRS on skewed datasets (Zipfian distribution)</p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded border border-zinc-700">
                      <h4 className="font-semibold text-lg mb-2 text-orange-400">Adaptive</h4>
                      <p className="text-zinc-300 text-sm">O(d·p·n) where p is proportion of active elements, often p &lt; 0.5</p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded border border-zinc-700">
                      <h4 className="font-semibold text-lg mb-2 text-orange-400">Stable</h4>
                      <p className="text-zinc-300 text-sm">Maintains stable sorting property for multi-key sorting</p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded border border-zinc-700">
                      <h4 className="font-semibold text-lg mb-2 text-orange-400">Real-World</h4>
                      <p className="text-zinc-300 text-sm">Excels on non-uniform distributions (web analytics, sensor data)</p>
                    </div>
                  </div>
                </div>

                <div className="text-center pt-6">
                  <button onClick={() => { setActiveTab('visualizer'); setCurrentAlgo('slpr'); setInputType('skewed'); }}
                    className="bg-orange-600 hover:bg-orange-700 px-8 py-4 rounded font-bold text-lg transition inline-flex items-center gap-2">
                    Visualize SLPR <Zap size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'algorithms' && (
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded">
              <h2 className="text-3xl font-bold mb-6">Comparison-Based Sorting</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(algorithms).filter(([_, a]) => a.category === 'Comparison').map(([key, algo]) => (
                  <div key={key} onClick={() => { setCurrentAlgo(key); setActiveTab('visualizer'); }}
                    className="bg-zinc-800 hover:bg-zinc-700 p-5 rounded cursor-pointer transition border border-zinc-700">
                    <h3 className="text-xl font-bold mb-2 text-orange-400">{algo.name}</h3>
                    <p className="text-sm text-zinc-300 mb-3">{algo.desc}</p>
                    <div className="flex gap-4 text-xs">
                      <span className="text-zinc-400">Time: <span className="text-orange-400 font-mono">{algo.time}</span></span>
                      <span className="text-zinc-400">Space: <span className="text-orange-400 font-mono">{algo.space}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded">
              <h2 className="text-3xl font-bold mb-6">Non-Comparison Based Sorting</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(algorithms).filter(([_, a]) => a.category === 'Non-Comparison').map(([key, algo]) => (
                  <div key={key} onClick={() => { setCurrentAlgo(key); setActiveTab('visualizer'); }}
                    className={`p-5 rounded cursor-pointer transition ${key === 'slpr' ? 'bg-orange-950 border-2 border-orange-600' : 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700'}`}>
                    <h3 className="text-xl font-bold mb-2 text-orange-400">
                      {algo.name}
                      {key === 'slpr' && <span className="ml-2 text-xs bg-orange-600 px-2 py-1 rounded">RESEARCH</span>}
                    </h3>
                    <p className="text-sm text-zinc-300 mb-3">{algo.desc}</p>
                    <div className="flex gap-4 text-xs">
                      <span className="text-zinc-400">Time: <span className="text-orange-400 font-mono">{algo.time}</span></span>
                      <span className="text-zinc-400">Space: <span className="text-orange-400 font-mono">{algo.space}</span></span>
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
