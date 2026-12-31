// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_NAV = {
 "title": "Memory",
 "items": [
  {
   "title": "Closures",
   "group": "Ownership",
   "page": "closures/index.html"
  },
  {
   "title": "Drop order",
   "group": "Ownership",
   "page": "drop_order/index.html"
  },
  {
   "title": "Fn, FnMut and FnOnce",
   "group": "Ownership",
   "page": "fn_traits/index.html"
  },
  {
   "title": "for loop: v, &v and &mut v",
   "group": "Ownership",
   "page": "for_loop/index.html"
  },
  {
   "title": "Move, clone and copy",
   "group": "Ownership",
   "page": "moves/index.html"
  },
  {
   "title": "Partial moves",
   "group": "Ownership",
   "page": "partial_moves/index.html"
  },
  {
   "title": "Take, replace and swap",
   "group": "Ownership",
   "page": "take_replace_swap/index.html"
  },
  {
   "title": "Cell and OnceCell",
   "group": "Borrowing",
   "page": "cell_types/index.html"
  },
  {
   "title": "Dangling references",
   "group": "Borrowing",
   "page": "dangling_references/index.html"
  },
  {
   "title": "Lifetimes",
   "group": "Borrowing",
   "page": "lifetimes/index.html"
  },
  {
   "title": "Mutable sub-slices",
   "group": "Borrowing",
   "page": "mutable_slices/index.html"
  },
  {
   "title": "Pattern binding modes",
   "group": "Borrowing",
   "page": "binding_modes/index.html"
  },
  {
   "title": "PhantomData and variance",
   "group": "Borrowing",
   "page": "variance/index.html"
  },
  {
   "title": "Raw pointers",
   "group": "Borrowing",
   "page": "raw_pointers/index.html"
  },
  {
   "title": "Reborrowing",
   "group": "Borrowing",
   "page": "reborrowing/index.html"
  },
  {
   "title": "RefCell at runtime",
   "group": "Borrowing",
   "page": "refcell_runtime/index.html"
  },
  {
   "title": "Self-referential struct",
   "group": "Borrowing",
   "page": "self_reference/index.html"
  },
  {
   "title": "Shared and exclusive borrows",
   "group": "Borrowing",
   "page": "borrowing/index.html"
  },
  {
   "title": "Function calls and stack frames",
   "group": "Stack",
   "page": "stack_frames/index.html"
  },
  {
   "title": "Iterator chains",
   "group": "Stack",
   "page": "iterator_chains/index.html"
  },
  {
   "title": "Panic and unwinding",
   "group": "Stack",
   "page": "panic_unwind/index.html"
  },
  {
   "title": "Recursion and stack overflow",
   "group": "Stack",
   "page": "recursion/index.html"
  },
  {
   "title": "Returning large values",
   "group": "Stack",
   "page": "return_values/index.html"
  },
  {
   "title": "Shadowing",
   "group": "Stack",
   "page": "shadowing/index.html"
  },
  {
   "title": "Temporaries",
   "group": "Stack",
   "page": "temporaries/index.html"
  },
  {
   "title": "Uninitialized memory",
   "group": "Stack",
   "page": "uninitialized_memory/index.html"
  },
  {
   "title": "Array, Vec and boxed slice",
   "group": "Heap",
   "page": "array_vec_slice/index.html"
  },
  {
   "title": "BinaryHeap in memory",
   "group": "Heap",
   "page": "binary_heap_layout/index.html"
  },
  {
   "title": "BTreeMap in memory",
   "group": "Heap",
   "page": "btree_map_layout/index.html"
  },
  {
   "title": "Bump allocation",
   "group": "Heap",
   "page": "bump_allocation/index.html"
  },
  {
   "title": "Chars in UTF-8",
   "group": "Heap",
   "page": "utf8_chars/index.html"
  },
  {
   "title": "HashMap in memory",
   "group": "Heap",
   "page": "hash_map_layout/index.html"
  },
  {
   "title": "LinkedList in memory",
   "group": "Heap",
   "page": "linked_list_layout/index.html"
  },
  {
   "title": "Memory leaks",
   "group": "Heap",
   "page": "memory_leaks/index.html"
  },
  {
   "title": "Nested and flat Vec",
   "group": "Heap",
   "page": "nested_flat_vec/index.html"
  },
  {
   "title": "Reusing a Vec",
   "group": "Heap",
   "page": "vec_reuse/index.html"
  },
  {
   "title": "String building",
   "group": "Heap",
   "page": "string_building/index.html"
  },
  {
   "title": "String, &str and bytes",
   "group": "Heap",
   "page": "string_slices/index.html"
  },
  {
   "title": "Vec growth and reallocation",
   "group": "Heap",
   "page": "vec_growth/index.html"
  },
  {
   "title": "Vec insert and remove",
   "group": "Heap",
   "page": "vec_insert_remove/index.html"
  },
  {
   "title": "Vec of Strings",
   "group": "Heap",
   "page": "vec_of_strings/index.html"
  },
  {
   "title": "VecDeque in memory",
   "group": "Heap",
   "page": "vec_deque_ring/index.html"
  },
  {
   "title": "What the allocator does",
   "group": "Heap",
   "page": "allocator/index.html"
  },
  {
   "title": "Box and linked nodes",
   "group": "Smart pointers",
   "page": "box_list/index.html"
  },
  {
   "title": "Box<dyn Error>",
   "group": "Smart pointers",
   "page": "box_dyn_error/index.html"
  },
  {
   "title": "Box<dyn Trait>",
   "group": "Smart pointers",
   "page": "trait_objects/index.html"
  },
  {
   "title": "Cow in memory",
   "group": "Smart pointers",
   "page": "cow_memory/index.html"
  },
  {
   "title": "Rc, cycles and Weak",
   "group": "Smart pointers",
   "page": "rc_counts/index.html"
  },
  {
   "title": "Rc::make_mut and copy on write",
   "group": "Smart pointers",
   "page": "rc_make_mut/index.html"
  },
  {
   "title": "Rc::try_unwrap",
   "group": "Smart pointers",
   "page": "rc_try_unwrap/index.html"
  },
  {
   "title": "Rc<str>, Box<str> and String",
   "group": "Smart pointers",
   "page": "shared_strings/index.html"
  },
  {
   "title": "Static memory",
   "group": "Static",
   "page": "static_memory/index.html"
  },
  {
   "title": "Thread-local storage",
   "group": "Static",
   "page": "thread_local_storage/index.html"
  },
  {
   "title": "Alignment",
   "group": "Layout",
   "page": "alignment/index.html"
  },
  {
   "title": "Array of structs, struct of arrays",
   "group": "Layout",
   "page": "struct_of_arrays/index.html"
  },
  {
   "title": "Cache lines",
   "group": "Layout",
   "page": "cache_lines/index.html"
  },
  {
   "title": "Floats in memory",
   "group": "Layout",
   "page": "float_bits/index.html"
  },
  {
   "title": "Generics and monomorphization",
   "group": "Layout",
   "page": "generics/index.html"
  },
  {
   "title": "Numbers in bytes",
   "group": "Layout",
   "page": "integer_bytes/index.html"
  },
  {
   "title": "Option and enum size",
   "group": "Layout",
   "page": "enum_size/index.html"
  },
  {
   "title": "repr(packed) and repr(transparent)",
   "group": "Layout",
   "page": "packed_transparent/index.html"
  },
  {
   "title": "Small string optimization",
   "group": "Layout",
   "page": "small_string/index.html"
  },
  {
   "title": "Struct layout and padding",
   "group": "Layout",
   "page": "struct_layout/index.html"
  },
  {
   "title": "Unions and transmute",
   "group": "Layout",
   "page": "union_transmute/index.html"
  },
  {
   "title": "Virtual memory and pages",
   "group": "Layout",
   "page": "virtual_memory/index.html"
  },
  {
   "title": "Zero-sized types",
   "group": "Layout",
   "page": "zero_sized/index.html"
  },
  {
   "title": "Async functions and futures",
   "group": "Concurrency",
   "page": "async_futures/index.html"
  },
  {
   "title": "Atomics and ordering",
   "group": "Concurrency",
   "page": "atomics_ordering/index.html"
  },
  {
   "title": "Channels in memory",
   "group": "Concurrency",
   "page": "channels_memory/index.html"
  },
  {
   "title": "False sharing",
   "group": "Concurrency",
   "page": "false_sharing/index.html"
  },
  {
   "title": "RwLock and lock poisoning",
   "group": "Concurrency",
   "page": "rwlock_poison/index.html"
  },
  {
   "title": "Scoped threads",
   "group": "Concurrency",
   "page": "scoped_threads/index.html"
  },
  {
   "title": "Shared state between threads",
   "group": "Concurrency",
   "page": "shared_state/index.html"
  },
  {
   "title": "Thread functions",
   "group": "Concurrency",
   "page": "thread_functions/index.html"
  },
  {
   "title": "Threads and Arc",
   "group": "Concurrency",
   "page": "threads/index.html"
  }
 ]
};
