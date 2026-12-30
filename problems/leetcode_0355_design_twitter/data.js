// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "collect_sort": "use std::collections::HashSet;\n\nconst FEED: usize = 10;\n// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.\nconst PLACES: usize = 501;\n\npub struct Twitter {\n    // Redni broj sledeće objave; veći znači novija.\n    clock: u32,\n    // Objave svakog korisnika kao (vreme, broj objave), redom nastanka.\n    posts: Vec<Vec<(u32, i32)>>,\n    // Koga ko prati.\n    following: Vec<HashSet<i32>>,\n}\n\nimpl Twitter {\n    pub fn new() -> Self {\n        Twitter {\n            clock: 0,\n            posts: vec![Vec::new(); PLACES],\n            following: vec![HashSet::new(); PLACES],\n        }\n    }\n\n    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {\n        self.clock += 1;\n        self.posts[user_id as usize].push((self.clock, tweet_id));\n    }\n\n    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {\n        // Svoje objave idu uvek, pratio korisnik sebe ili ne.\n        let mut all = self.posts[user_id as usize].clone();\n        for &author in &self.following[user_id as usize] {\n            if author != user_id {\n                all.extend_from_slice(&self.posts[author as usize]);\n            }\n        }\n        // Najnovije prvo. Vremena su različita, pa jednakih nema.\n        all.sort_unstable_by(|a, b| b.cmp(a));\n        all.iter().take(FEED).map(|&(_, id)| id).collect()\n    }\n\n    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {\n        self.following[follower_id as usize].insert(followee_id);\n    }\n\n    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {\n        // Ako ga ne prati, remove ne menja ništa i vraća false.\n        self.following[follower_id as usize].remove(&followee_id);\n    }\n}\n",
  "global_log": "use std::collections::HashSet;\n\nconst FEED: usize = 10;\n// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.\nconst PLACES: usize = 501;\n\npub struct Twitter {\n    // (autor, broj objave), redom nastanka. Mesto u nizu je i vreme.\n    log: Vec<(i32, i32)>,\n    // Koga ko prati.\n    following: Vec<HashSet<i32>>,\n}\n\nimpl Twitter {\n    pub fn new() -> Self {\n        Twitter {\n            log: Vec::new(),\n            following: vec![HashSet::new(); PLACES],\n        }\n    }\n\n    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {\n        self.log.push((user_id, tweet_id));\n    }\n\n    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {\n        let list = &self.following[user_id as usize];\n        let wanted = |a: &i32| *a == user_id || list.contains(a);\n        // Od najnovije unazad. take prekida prolaz posle desete pogođene.\n        self.log\n            .iter()\n            .rev()\n            .filter(|(author, _)| wanted(author))\n            .take(FEED)\n            .map(|&(_, id)| id)\n            .collect()\n    }\n\n    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {\n        self.following[follower_id as usize].insert(followee_id);\n    }\n\n    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {\n        // Ako ga ne prati, remove ne menja ništa i vraća false.\n        self.following[follower_id as usize].remove(&followee_id);\n    }\n}\n",
  "heap_merge": "use std::collections::binary_heap::PeekMut;\nuse std::collections::{BinaryHeap, HashSet};\n\nconst FEED: usize = 10;\n// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.\nconst PLACES: usize = 501;\n\npub struct Twitter {\n    // Redni broj sledeće objave; veći znači novija.\n    clock: u32,\n    // Objave svakog korisnika kao (vreme, broj objave), redom nastanka.\n    posts: Vec<Vec<(u32, i32)>>,\n    // Koga ko prati.\n    following: Vec<HashSet<i32>>,\n}\n\nimpl Twitter {\n    pub fn new() -> Self {\n        Twitter {\n            clock: 0,\n            posts: vec![Vec::new(); PLACES],\n            following: vec![HashSet::new(); PLACES],\n        }\n    }\n\n    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {\n        self.clock += 1;\n        self.posts[user_id as usize].push((self.clock, tweet_id));\n    }\n\n    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {\n        let list = &self.following[user_id as usize];\n        let others = list.iter().filter(|&&a| a != user_id);\n        // Od svakog autora jedan član: (najnovija objava, sve pre nje).\n        // Poredi se prvo vreme, pa je na vrhu najnovija od svih.\n        let mut heap: BinaryHeap<_> = others\n            .chain([&user_id])\n            .filter_map(|&a| self.posts[a as usize].split_last())\n            .collect();\n        let mut feed = Vec::with_capacity(FEED);\n        while feed.len() < FEED {\n            let Some(mut top) = heap.peek_mut() else {\n                // Niko od praćenih nema više nijednu objavu.\n                break;\n            };\n            let (&(_, id), older) = *top;\n            feed.push(id);\n            // Na njeno mesto dolazi prethodna objava istog autora.\n            match older.split_last() {\n                Some(next) => *top = next,\n                None => {\n                    PeekMut::pop(top);\n                }\n            }\n        }\n        feed\n    }\n\n    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {\n        self.following[follower_id as usize].insert(followee_id);\n    }\n\n    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {\n        // Ako ga ne prati, remove ne menja ništa i vraća false.\n        self.following[follower_id as usize].remove(&followee_id);\n    }\n}\n",
  "ready_feeds": "use std::collections::HashSet;\n\nconst FEED: usize = 10;\n// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.\nconst PLACES: usize = 501;\n\npub struct Twitter {\n    // Redni broj sledeće objave; veći znači novija.\n    clock: u32,\n    // Objave svakog korisnika kao (vreme, broj objave), redom nastanka.\n    posts: Vec<Vec<(u32, i32)>>,\n    // Koga ko prati, i obrnuto: ko sve prati njega.\n    following: Vec<HashSet<i32>>,\n    followers: Vec<HashSet<i32>>,\n    // Gotovi pregledi, najviše FEED objava, najnovija je na kraju.\n    feeds: Vec<Vec<(u32, i32)>>,\n}\n\nimpl Twitter {\n    pub fn new() -> Self {\n        Twitter {\n            clock: 0,\n            posts: vec![Vec::new(); PLACES],\n            following: vec![HashSet::new(); PLACES],\n            followers: vec![HashSet::new(); PLACES],\n            feeds: vec![Vec::new(); PLACES],\n        }\n    }\n\n    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {\n        self.clock += 1;\n        let post = (self.clock, tweet_id);\n        self.posts[user_id as usize].push(post);\n        // Upis kod autora i kod svakog pratioca.\n        let list = &self.followers[user_id as usize];\n        for &reader in list.iter().chain([&user_id]) {\n            let feed = &mut self.feeds[reader as usize];\n            if feed.len() == FEED {\n                feed.remove(0);\n            }\n            feed.push(post);\n        }\n    }\n\n    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {\n        let feed = &self.feeds[user_id as usize];\n        feed.iter().rev().map(|&(_, id)| id).collect()\n    }\n\n    /// Dodaje u pregled poslednjih FEED objava jednog autora.\n    fn add_author(&mut self, reader: i32, author: i32) {\n        let posts = &self.posts[author as usize];\n        let feed = &mut self.feeds[reader as usize];\n        // Starije od poslednjih FEED ne mogu da uđu u pregled.\n        feed.extend(&posts[posts.len().saturating_sub(FEED)..]);\n        feed.sort_unstable();\n        // Višak je na početku, jer su tu najstarije.\n        feed.drain(..feed.len().saturating_sub(FEED));\n    }\n\n    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {\n        let list = &mut self.following[follower_id as usize];\n        // Praćenje sebe ili nekoga ko se već prati bi udvojilo objave.\n        if follower_id == followee_id || !list.insert(followee_id) {\n            return;\n        }\n        self.followers[followee_id as usize].insert(follower_id);\n        self.add_author(follower_id, followee_id);\n    }\n\n    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {\n        let list = &mut self.following[follower_id as usize];\n        if !list.remove(&followee_id) {\n            return;\n        }\n        let authors: Vec<i32> = list.iter().copied().collect();\n        self.followers[followee_id as usize].remove(&follower_id);\n        // Izbaciti njegove nije dovoljno: treba vratiti starije objave\n        // ostalih, koje su ranije istisnute. Zato sve ispočetka.\n        self.feeds[follower_id as usize].clear();\n        self.add_author(follower_id, follower_id);\n        for author in authors {\n            self.add_author(follower_id, author);\n        }\n    }\n}\n"
 },
 "bench": {
  "read": [
   {
    "n": 1,
    "collect_sort": 478.1,
    "global_log": 38836,
    "heap_merge": 244.8,
    "ready_feeds": 39.2
   },
   {
    "n": 3,
    "collect_sort": 1049.2,
    "global_log": 19910.3,
    "heap_merge": 362.9,
    "ready_feeds": 41.4
   },
   {
    "n": 10,
    "collect_sort": 2615,
    "global_log": 7813.1,
    "heap_merge": 735.2,
    "ready_feeds": 49.2
   },
   {
    "n": 30,
    "collect_sort": 7039,
    "global_log": 3178.5,
    "heap_merge": 1227.3,
    "ready_feeds": 71.9
   },
   {
    "n": 100,
    "collect_sort": 24730.6,
    "global_log": 1221,
    "heap_merge": 3095.8,
    "ready_feeds": 155.5
   },
   {
    "n": 300,
    "collect_sort": 79756.7,
    "global_log": 606.5,
    "heap_merge": 7690.6,
    "ready_feeds": 407.9
   }
  ],
  "write": [
   {
    "n": 1,
    "collect_sort": 77.5,
    "global_log": 4500.5,
    "heap_merge": 47.6,
    "ready_feeds": 57.4
   },
   {
    "n": 3,
    "collect_sort": 145.8,
    "global_log": 2539.2,
    "heap_merge": 55.3,
    "ready_feeds": 77.2
   },
   {
    "n": 10,
    "collect_sort": 379.8,
    "global_log": 893.4,
    "heap_merge": 97.3,
    "ready_feeds": 156
   },
   {
    "n": 30,
    "collect_sort": 935.8,
    "global_log": 325.1,
    "heap_merge": 159.1,
    "ready_feeds": 371.2
   },
   {
    "n": 100,
    "collect_sort": 3169.7,
    "global_log": 146.8,
    "heap_merge": 349.6,
    "ready_feeds": 1069
   },
   {
    "n": 300,
    "collect_sort": 10149.4,
    "global_log": 73.3,
    "heap_merge": 945,
    "ready_feeds": 3407.6
   }
  ],
  "mixed": [
   {
    "n": 1,
    "collect_sort": 137.5,
    "global_log": 8951.9,
    "heap_merge": 80.3,
    "ready_feeds": 85.4
   },
   {
    "n": 3,
    "collect_sort": 321.6,
    "global_log": 6474.4,
    "heap_merge": 135.7,
    "ready_feeds": 184
   },
   {
    "n": 10,
    "collect_sort": 791.7,
    "global_log": 2298,
    "heap_merge": 222.4,
    "ready_feeds": 496.9
   },
   {
    "n": 30,
    "collect_sort": 2205,
    "global_log": 858.4,
    "heap_merge": 385.7,
    "ready_feeds": 1453.6
   },
   {
    "n": 100,
    "collect_sort": 7092.9,
    "global_log": 379,
    "heap_merge": 913.9,
    "ready_feeds": 4725.9
   },
   {
    "n": 300,
    "collect_sort": 23076.7,
    "global_log": 192.2,
    "heap_merge": 2228.6,
    "ready_feeds": 13896.3
   }
  ],
  "quiet": [
   {
    "n": 1,
    "collect_sort": 155.6,
    "global_log": 85532.2,
    "heap_merge": 125.5,
    "ready_feeds": 35.4
   },
   {
    "n": 3,
    "collect_sort": 256,
    "global_log": 89804.8,
    "heap_merge": 257.6,
    "ready_feeds": 35.6
   },
   {
    "n": 10,
    "collect_sort": 727,
    "global_log": 81215.2,
    "heap_merge": 694.7,
    "ready_feeds": 32.3
   },
   {
    "n": 30,
    "collect_sort": 1867.8,
    "global_log": 74281.3,
    "heap_merge": 1479.5,
    "ready_feeds": 32.8
   },
   {
    "n": 100,
    "collect_sort": 5894.8,
    "global_log": 82659.8,
    "heap_merge": 2887.2,
    "ready_feeds": 32.4
   },
   {
    "n": 300,
    "collect_sort": 17195.8,
    "global_log": 72743.8,
    "heap_merge": 7288.6,
    "ready_feeds": 33.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ]
   ]
  ]
 ]
};
