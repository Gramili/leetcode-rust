// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "channel": "use std::sync::mpsc::{Receiver, SyncSender, TrySendError, sync_channel};\n\npub struct Producer<T> {\n    to: SyncSender<T>,\n}\n\npub struct Consumer<T> {\n    from: Receiver<T>,\n}\n\npub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {\n    // Sa nula mesta bi svaki send čekao da ga neko odmah primi.\n    let (to, from) = sync_channel(capacity.max(1));\n    (Producer { to }, Consumer { from })\n}\n\nimpl<T> Producer<T> {\n    /// Pun red vrati poruku nazad.\n    pub fn push(&mut self, item: T) -> Result<(), T> {\n        self.to.try_send(item).map_err(|error| match error {\n            TrySendError::Full(item) => item,\n            // Druga strana je otišla: poruku više nema ko da primi.\n            TrySendError::Disconnected(item) => item,\n        })\n    }\n}\n\nimpl<T> Consumer<T> {\n    pub fn pop(&mut self) -> Option<T> {\n        // Prazan i zatvoren kanal ovde izgledaju isto.\n        self.from.try_recv().ok()\n    }\n}\n",
  "locked": "use std::collections::VecDeque;\nuse std::sync::{Arc, Mutex, MutexGuard, PoisonError};\n\npub struct Locked<T> {\n    items: Arc<Mutex<VecDeque<T>>>,\n    capacity: usize,\n}\n\n/// Obe strane drže isti red; svaka može i da šalje i da prima.\nimpl<T> Clone for Locked<T> {\n    fn clone(&self) -> Self {\n        Self {\n            items: Arc::clone(&self.items),\n            capacity: self.capacity,\n        }\n    }\n}\n\nimpl<T> Locked<T> {\n    pub fn new(capacity: usize) -> Self {\n        Self {\n            items: Arc::new(Mutex::new(VecDeque::with_capacity(capacity))),\n            capacity,\n        }\n    }\n\n    /// Pun red vrati poruku nazad.\n    pub fn push(&self, item: T) -> Result<(), T> {\n        // Ako je druga nit unutra, ovde se čeka.\n        let mut items = self.lock();\n        if items.len() == self.capacity {\n            return Err(item);\n        }\n        items.push_back(item);\n        // Brava se otpušta na kraju funkcije.\n        Ok(())\n    }\n\n    pub fn pop(&self) -> Option<T> {\n        self.lock().pop_front()\n    }\n\n    fn lock(&self) -> MutexGuard<'_, VecDeque<T>> {\n        // Red ne ostaje napola izmenjen ni kad neka nit padne.\n        self.items.lock().unwrap_or_else(PoisonError::into_inner)\n    }\n}\n",
  "ring": "use std::cell::UnsafeCell;\nuse std::mem::MaybeUninit;\nuse std::sync::Arc;\nuse std::sync::atomic::{AtomicUsize, Ordering};\n\nstruct Shared<T> {\n    slots: Box<[UnsafeCell<MaybeUninit<T>>]>,\n    /// Koliko je poruka uzeto otkad red postoji. Menja ga samo Consumer.\n    head: AtomicUsize,\n    /// Koliko je poruka upisano. Menja ga samo Producer.\n    tail: AtomicUsize,\n}\n\n// SAFETY: istom mestu nikad ne pristupaju obe niti. Mesta od head do tail\n// pripadaju primaocu, ostala pošiljaocu, a vlasništvo prelazi upisom\n// brojača (Release) koji druga strana pročita (Acquire). Poruke prelaze u\n// drugu nit, pa T mora da bude Send.\nunsafe impl<T: Send> Sync for Shared<T> {}\n\n/// Jedina strana koja šalje. Nema Clone, a push traži &mut.\npub struct Producer<T> {\n    shared: Arc<Shared<T>>,\n}\n\n/// Jedina strana koja prima.\npub struct Consumer<T> {\n    shared: Arc<Shared<T>>,\n}\n\npub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {\n    // Stepen dvojke, da mesto bude maska, i da brojač sme da se prevrne.\n    let size = capacity.next_power_of_two();\n    let empty = || UnsafeCell::new(MaybeUninit::uninit());\n    let shared = Arc::new(Shared {\n        slots: (0..size).map(|_| empty()).collect(),\n        head: AtomicUsize::new(0),\n        tail: AtomicUsize::new(0),\n    });\n    let other = Arc::clone(&shared);\n    (Producer { shared }, Consumer { shared: other })\n}\n\nimpl<T> Producer<T> {\n    /// Pun red vrati poruku nazad.\n    pub fn push(&mut self, item: T) -> Result<(), T> {\n        let shared = &*self.shared;\n        // Sopstveni brojač: niko drugi ga ne menja.\n        let tail = shared.tail.load(Ordering::Relaxed);\n        // Tuđi: Acquire, da se vidi i da je primalac završio čitanje.\n        let head = shared.head.load(Ordering::Acquire);\n        if tail.wrapping_sub(head) == shared.slots.len() {\n            return Err(item);\n        }\n        let slot = &shared.slots[tail & (shared.slots.len() - 1)];\n        // SAFETY: mesto je van [head, tail), pa ga primalac ne dira, a\n        // drugog pošiljaoca nema: Producer se ne kopira i push traži &mut.\n        unsafe { (*slot.get()).write(item) };\n        // Tek sada se objavi. Release: ko vidi ovaj broj, vidi i poruku.\n        shared.tail.store(tail.wrapping_add(1), Ordering::Release);\n        Ok(())\n    }\n}\n\nimpl<T> Consumer<T> {\n    pub fn pop(&mut self) -> Option<T> {\n        let shared = &*self.shared;\n        let head = shared.head.load(Ordering::Relaxed);\n        // Acquire je par za Release iz push: iza njega se vidi poruka.\n        let tail = shared.tail.load(Ordering::Acquire);\n        if head == tail {\n            return None;\n        }\n        let slot = &shared.slots[head & (shared.slots.len() - 1)];\n        // SAFETY: mesto je u [head, tail), dakle upisano je i objavljeno, a\n        // čita se jednom, jer se head odmah zatim pomera.\n        let item = unsafe { (*slot.get()).assume_init_read() };\n        // Release: tek posle čitanja pošiljalac sme da piše preko.\n        shared.head.store(head.wrapping_add(1), Ordering::Release);\n        Some(item)\n    }\n}\n\nimpl<T> Drop for Shared<T> {\n    fn drop(&mut self) {\n        // Obe strane su otišle; neuzete poruke mora neko da oslobodi.\n        let tail = *self.tail.get_mut();\n        let mut head = *self.head.get_mut();\n        while head != tail {\n            let at = head & (self.slots.len() - 1);\n            // SAFETY: mesta u [head, tail) su upisana, a niko ih nije uzeo.\n            unsafe { self.slots[at].get_mut().assume_init_drop() };\n            head = head.wrapping_add(1);\n        }\n    }\n}\n",
  "spsc": "use std::cell::UnsafeCell;\nuse std::mem::MaybeUninit;\nuse std::sync::Arc;\nuse std::sync::atomic::{AtomicUsize, Ordering};\n\n/// Brojač sam na svom komadu memorije, da upis u jedan ne izbaci drugi iz\n/// keša druge niti.\n#[repr(align(128))]\nstruct Apart(AtomicUsize);\n\nstruct Shared<T> {\n    slots: Box<[UnsafeCell<MaybeUninit<T>>]>,\n    /// Koliko je poruka uzeto otkad red postoji. Menja ga samo Consumer.\n    head: Apart,\n    /// Koliko je poruka upisano. Menja ga samo Producer.\n    tail: Apart,\n}\n\n// SAFETY: istom mestu nikad ne pristupaju obe niti. Mesta od head do tail\n// pripadaju primaocu, ostala pošiljaocu, a vlasništvo prelazi upisom\n// brojača (Release) koji druga strana pročita (Acquire). Poruke prelaze u\n// drugu nit, pa T mora da bude Send.\nunsafe impl<T: Send> Sync for Shared<T> {}\n\n/// Jedina strana koja šalje. Nema Clone, a push traži &mut.\npub struct Producer<T> {\n    shared: Arc<Shared<T>>,\n    /// Isto što i shared.tail, ali bez čitanja deljene memorije.\n    tail: usize,\n    /// Poslednji viđen head. Pravi može samo da bude veći.\n    head_seen: usize,\n}\n\n/// Jedina strana koja prima.\npub struct Consumer<T> {\n    shared: Arc<Shared<T>>,\n    head: usize,\n    /// Poslednji viđen tail. Pravi može samo da bude veći.\n    tail_seen: usize,\n}\n\npub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {\n    // Stepen dvojke, da mesto bude maska, i da brojač sme da se prevrne.\n    let size = capacity.next_power_of_two();\n    let empty = || UnsafeCell::new(MaybeUninit::uninit());\n    let shared = Arc::new(Shared {\n        slots: (0..size).map(|_| empty()).collect(),\n        head: Apart(AtomicUsize::new(0)),\n        tail: Apart(AtomicUsize::new(0)),\n    });\n    let producer = Producer {\n        shared: Arc::clone(&shared),\n        tail: 0,\n        head_seen: 0,\n    };\n    let consumer = Consumer {\n        shared,\n        head: 0,\n        tail_seen: 0,\n    };\n    (producer, consumer)\n}\n\nimpl<T> Producer<T> {\n    /// Pun red vrati poruku nazad.\n    pub fn push(&mut self, item: T) -> Result<(), T> {\n        let shared = &*self.shared;\n        let size = shared.slots.len();\n        if self.tail.wrapping_sub(self.head_seen) == size {\n            // Izgleda puno. Tek sada se pita druga strana.\n            self.head_seen = shared.head.0.load(Ordering::Acquire);\n            if self.tail.wrapping_sub(self.head_seen) == size {\n                return Err(item);\n            }\n        }\n        let slot = &shared.slots[self.tail & (size - 1)];\n        // SAFETY: mesto je van [head, tail), pa ga primalac ne dira, a\n        // drugog pošiljaoca nema: Producer se ne kopira i push traži &mut.\n        unsafe { (*slot.get()).write(item) };\n        self.tail = self.tail.wrapping_add(1);\n        // Tek sada se objavi. Release: ko vidi ovaj broj, vidi i poruku.\n        shared.tail.0.store(self.tail, Ordering::Release);\n        Ok(())\n    }\n}\n\nimpl<T> Consumer<T> {\n    pub fn pop(&mut self) -> Option<T> {\n        let shared = &*self.shared;\n        if self.head == self.tail_seen {\n            // Izgleda prazno. Acquire je par za Release iz push.\n            self.tail_seen = shared.tail.0.load(Ordering::Acquire);\n            if self.head == self.tail_seen {\n                return None;\n            }\n        }\n        let slot = &shared.slots[self.head & (shared.slots.len() - 1)];\n        // SAFETY: mesto je u [head, tail), dakle upisano je i objavljeno, a\n        // čita se jednom, jer se head odmah zatim pomera.\n        let item = unsafe { (*slot.get()).assume_init_read() };\n        self.head = self.head.wrapping_add(1);\n        // Release: tek posle čitanja pošiljalac sme da piše preko.\n        shared.head.0.store(self.head, Ordering::Release);\n        Some(item)\n    }\n}\n\nimpl<T> Drop for Shared<T> {\n    fn drop(&mut self) {\n        // Obe strane su otišle; neuzete poruke mora neko da oslobodi.\n        let tail = *self.tail.0.get_mut();\n        let mut head = *self.head.0.get_mut();\n        while head != tail {\n            let at = head & (self.slots.len() - 1);\n            // SAFETY: mesta u [head, tail) su upisana, a niko ih nije uzeo.\n            unsafe { self.slots[at].get_mut().assume_init_drop() };\n            head = head.wrapping_add(1);\n        }\n    }\n}\n"
 },
 "bench": {
  "protok": [
   {
    "n": 2,
    "locked": 520.47,
    "channel": 106.31,
    "ring": 55.29,
    "spsc": 78.04,
    "cached": 58.83,
    "apart": 77.01,
    "apart64": 76.89,
    "safe": 154.53,
    "blocking": 5160.88
   },
   {
    "n": 16,
    "locked": 234.76,
    "channel": 47.72,
    "ring": 27.92,
    "spsc": 16.53,
    "cached": 39.23,
    "apart": 29.91,
    "apart64": 22.66,
    "safe": 85.68,
    "blocking": 567.91
   },
   {
    "n": 128,
    "locked": 180.26,
    "channel": 34.35,
    "ring": 12.23,
    "spsc": 12.4,
    "cached": 27.22,
    "apart": 26.58,
    "apart64": 15.44,
    "safe": 93.53,
    "blocking": 33.53
   },
   {
    "n": 1024,
    "locked": 119.41,
    "channel": 50.11,
    "ring": 27.94,
    "spsc": 13.17,
    "cached": 26.9,
    "apart": 25.32,
    "apart64": 13.84,
    "safe": 86.45,
    "blocking": 38.67
   },
   {
    "n": 16384,
    "locked": 120.31,
    "channel": 43.52,
    "ring": 28.54,
    "spsc": 12.47,
    "cached": 26.47,
    "apart": 23.63,
    "apart64": 11.93,
    "safe": 46.86,
    "blocking": 30.83
   }
  ],
  "odziv": [
   {
    "n": 2,
    "locked": 880.65,
    "channel": 261.63,
    "ring": 179.71,
    "spsc": 216.26,
    "cached": 224.02,
    "apart": 263.45,
    "apart64": 237.76,
    "safe": 284.76
   },
   {
    "n": 16,
    "locked": 881.51,
    "channel": 260.95,
    "ring": 177.38,
    "spsc": 213.27,
    "cached": 221.59,
    "apart": 254.58,
    "apart64": 200.68,
    "safe": 267.94
   },
   {
    "n": 128,
    "locked": 835.04,
    "channel": 256.2,
    "ring": 178.64,
    "spsc": 209.78,
    "cached": 218.13,
    "apart": 270.23,
    "apart64": 203.24,
    "safe": 273.82
   },
   {
    "n": 1024,
    "locked": 806.91,
    "channel": 249.52,
    "ring": 186,
    "spsc": 204.91,
    "cached": 227.6,
    "apart": 265.89,
    "apart64": 205.47,
    "safe": 270.43
   },
   {
    "n": 16384,
    "locked": 811.06,
    "channel": 262.24,
    "ring": 185.35,
    "spsc": 204.91,
    "cached": 215.99,
    "apart": 261.2,
    "apart64": 209.06,
    "safe": 265.8
   }
  ],
  "jedna": [
   {
    "n": 2,
    "locked": 30.16,
    "channel": 26.62,
    "ring": 3.03,
    "spsc": 3.88,
    "cached": 3.65,
    "apart": 3.48,
    "apart64": 3.8,
    "safe": 33.1
   },
   {
    "n": 16,
    "locked": 30.3,
    "channel": 25.98,
    "ring": 3.02,
    "spsc": 3.65,
    "cached": 3.27,
    "apart": 3.55,
    "apart64": 3.61,
    "safe": 31.72
   },
   {
    "n": 128,
    "locked": 30.11,
    "channel": 25.59,
    "ring": 3.03,
    "spsc": 4.06,
    "cached": 3.27,
    "apart": 3.68,
    "apart64": 3.67,
    "safe": 31.72
   },
   {
    "n": 1024,
    "locked": 30.04,
    "channel": 25.55,
    "ring": 3.36,
    "spsc": 3.74,
    "cached": 3.52,
    "apart": 3.68,
    "apart64": 3.74,
    "safe": 32.18
   },
   {
    "n": 16384,
    "locked": 30.46,
    "channel": 25.92,
    "ring": 3.4,
    "spsc": 3.93,
    "cached": 3.47,
    "apart": 3.83,
    "apart64": 3.7,
    "safe": 32.02
   }
  ]
 },
 "concepts": []
};
