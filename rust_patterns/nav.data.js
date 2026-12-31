// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_NAV = {
 "title": "Rust patterns",
 "items": [
  {
   "title": "#[must_use]",
   "group": "Error handling",
   "page": "must_use/index.html"
  },
  {
   "title": "Collect all errors",
   "group": "Error handling",
   "page": "collect_errors/index.html"
  },
  {
   "title": "Collect into Result",
   "group": "Error handling",
   "page": "collect_result/index.html"
  },
  {
   "title": "Error context and source chain",
   "group": "Error handling",
   "page": "error_context/index.html"
  },
  {
   "title": "Error enum instead of String errors",
   "group": "Error handling",
   "page": "error_enum/index.html"
  },
  {
   "title": "Explicit overflow handling",
   "group": "Error handling",
   "page": "explicit_overflow/index.html"
  },
  {
   "title": "From for errors instead of map_err",
   "group": "Error handling",
   "page": "from_errors/index.html"
  },
  {
   "title": "Panic or Result",
   "group": "Error handling",
   "page": "panic_or_result/index.html"
  },
  {
   "title": "Question mark instead of unwrap",
   "group": "Error handling",
   "page": "question_mark/index.html"
  },
  {
   "title": "Return the input on failure",
   "group": "Error handling",
   "page": "return_input_on_error/index.html"
  },
  {
   "title": "#[non_exhaustive]",
   "group": "Enums and matching",
   "page": "non_exhaustive/index.html"
  },
  {
   "title": "Exhaustive match instead of wildcard",
   "group": "Enums and matching",
   "page": "match_exhaustive/index.html"
  },
  {
   "title": "Let-else and guard clauses",
   "group": "Enums and matching",
   "page": "let_else/index.html"
  },
  {
   "title": "Option combinators instead of nested match",
   "group": "Enums and matching",
   "page": "option_combinators/index.html"
  },
  {
   "title": "Slice patterns instead of indexing",
   "group": "Enums and matching",
   "page": "slice_patterns/index.html"
  },
  {
   "title": "Custom iterator instead of returning a Vec",
   "group": "Iterators",
   "page": "custom_iterator/index.html"
  },
  {
   "title": "impl Trait instead of Box<dyn Iterator>",
   "group": "Iterators",
   "page": "return_impl_trait/index.html"
  },
  {
   "title": "IntoIterator for your own type",
   "group": "Iterators",
   "page": "into_iterator/index.html"
  },
  {
   "title": "Iterators instead of index loop",
   "group": "Iterators",
   "page": "iterators/index.html"
  },
  {
   "title": "Retain and drain instead of removing in a loop",
   "group": "Iterators",
   "page": "retain_drain/index.html"
  },
  {
   "title": "Const generics for sizes",
   "group": "Types as guarantees",
   "page": "const_generics/index.html"
  },
  {
   "title": "Enum state instead of flags",
   "group": "Types as guarantees",
   "page": "enum_state/index.html"
  },
  {
   "title": "FromStr and Display round trip",
   "group": "Types as guarantees",
   "page": "from_str_display/index.html"
  },
  {
   "title": "Newtype instead of primitive",
   "group": "Types as guarantees",
   "page": "newtype/index.html"
  },
  {
   "title": "Options struct with Default",
   "group": "Types as guarantees",
   "page": "options_default/index.html"
  },
  {
   "title": "Parse, don't validate",
   "group": "Types as guarantees",
   "page": "parse_dont_validate/index.html"
  },
  {
   "title": "Redacted Debug for secrets",
   "group": "Types as guarantees",
   "page": "redacted_debug/index.html"
  },
  {
   "title": "TryFrom instead of as",
   "group": "Types as guarantees",
   "page": "try_from_conversion/index.html"
  },
  {
   "title": "Typestate instead of runtime flags",
   "group": "Types as guarantees",
   "page": "typestate/index.html"
  },
  {
   "title": "Arena indices instead of Rc<RefCell>",
   "group": "Ownership and borrowing",
   "page": "arena_indices/index.html"
  },
  {
   "title": "Borrow instead of clone",
   "group": "Ownership and borrowing",
   "page": "borrow_not_clone/index.html"
  },
  {
   "title": "Closure scope instead of returned guard",
   "group": "Ownership and borrowing",
   "page": "scoped_access/index.html"
  },
  {
   "title": "Entry API instead of double lookup",
   "group": "Ownership and borrowing",
   "page": "entry_api/index.html"
  },
  {
   "title": "Explicit close instead of Drop",
   "group": "Ownership and borrowing",
   "page": "explicit_close/index.html"
  },
  {
   "title": "Flexible parameters",
   "group": "Ownership and borrowing",
   "page": "flexible_params/index.html"
  },
  {
   "title": "Interior mutability behind a shared reference",
   "group": "Ownership and borrowing",
   "page": "interior_mutability/index.html"
  },
  {
   "title": "Look up by &str",
   "group": "Ownership and borrowing",
   "page": "borrowed_lookup/index.html"
  },
  {
   "title": "RAII guard instead of manual cleanup",
   "group": "Ownership and borrowing",
   "page": "raii_guard/index.html"
  },
  {
   "title": "Safe wrapper around unsafe",
   "group": "Ownership and borrowing",
   "page": "safe_unsafe/index.html"
  },
  {
   "title": "Split borrows instead of borrowing all of self",
   "group": "Ownership and borrowing",
   "page": "split_borrows/index.html"
  },
  {
   "title": "Take and replace instead of clone",
   "group": "Ownership and borrowing",
   "page": "take_replace/index.html"
  },
  {
   "title": "Weak back references",
   "group": "Ownership and borrowing",
   "page": "weak_back_refs/index.html"
  },
  {
   "title": "Associated types vs generic parameters",
   "group": "Traits and dispatch",
   "page": "associated_types/index.html"
  },
  {
   "title": "Blanket implementation",
   "group": "Traits and dispatch",
   "page": "blanket_impl/index.html"
  },
  {
   "title": "Composition instead of Deref inheritance",
   "group": "Traits and dispatch",
   "page": "deref_polymorphism/index.html"
  },
  {
   "title": "Dyn-compatible trait",
   "group": "Traits and dispatch",
   "page": "dyn_compatible/index.html"
  },
  {
   "title": "Enum, dyn or generics for dispatch",
   "group": "Traits and dispatch",
   "page": "dispatch/index.html"
  },
  {
   "title": "Extension trait for foreign types",
   "group": "Traits and dispatch",
   "page": "extension_trait/index.html"
  },
  {
   "title": "Hash and Eq that agree",
   "group": "Traits and dispatch",
   "page": "hash_eq_contract/index.html"
  },
  {
   "title": "Inject the clock",
   "group": "Traits and dispatch",
   "page": "inject_clock/index.html"
  },
  {
   "title": "macro_rules! only for repetition",
   "group": "Traits and dispatch",
   "page": "macro_repetition/index.html"
  },
  {
   "title": "Read and Write instead of File",
   "group": "Traits and dispatch",
   "page": "io_traits/index.html"
  },
  {
   "title": "Sealed trait instead of open trait",
   "group": "Traits and dispatch",
   "page": "sealed_trait/index.html"
  },
  {
   "title": "Total order for floats",
   "group": "Traits and dispatch",
   "page": "total_order/index.html"
  },
  {
   "title": "Atomic update instead of load and store",
   "group": "Concurrency",
   "page": "atomic_updates/index.html"
  },
  {
   "title": "Channels instead of shared state",
   "group": "Concurrency",
   "page": "channels/index.html"
  },
  {
   "title": "Condvar instead of a busy loop",
   "group": "Concurrency",
   "page": "condvar/index.html"
  },
  {
   "title": "Graceful shutdown",
   "group": "Concurrency",
   "page": "graceful_shutdown/index.html"
  },
  {
   "title": "LazyLock instead of static mut",
   "group": "Concurrency",
   "page": "lazy_lock/index.html"
  },
  {
   "title": "Lock ordering",
   "group": "Concurrency",
   "page": "lock_ordering/index.html"
  },
  {
   "title": "Scoped threads instead of Arc",
   "group": "Concurrency",
   "page": "scoped_threads/index.html"
  },
  {
   "title": "Short lock scope",
   "group": "Concurrency",
   "page": "lock_scope/index.html"
  },
  {
   "title": "Cow instead of always cloning",
   "group": "Strings and memory",
   "page": "cow/index.html"
  },
  {
   "title": "Reserve String capacity",
   "group": "Strings and memory",
   "page": "string_capacity/index.html"
  },
  {
   "title": "Reuse the read buffer",
   "group": "Strings and memory",
   "page": "buffer_reuse/index.html"
  }
 ]
};
