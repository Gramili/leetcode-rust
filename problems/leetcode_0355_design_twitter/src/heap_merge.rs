//! Objave svakog autora su već uređene, pa se spajaju gomilom, i to samo
//! dok se ne skupi deset. Pregled je O(k), k je broj praćenih.

use std::collections::binary_heap::PeekMut;
use std::collections::{BinaryHeap, HashSet};

const FEED: usize = 10;
// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.
const PLACES: usize = 501;

pub struct Twitter {
    // Redni broj sledeće objave; veći znači novija.
    clock: u32,
    // Objave svakog korisnika kao (vreme, broj objave), redom nastanka.
    posts: Vec<Vec<(u32, i32)>>,
    // Koga ko prati.
    following: Vec<HashSet<i32>>,
}

impl Twitter {
    pub fn new() -> Self {
        Twitter {
            clock: 0,
            posts: vec![Vec::new(); PLACES],
            following: vec![HashSet::new(); PLACES],
        }
    }

    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {
        self.clock += 1;
        self.posts[user_id as usize].push((self.clock, tweet_id));
    }

    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {
        let list = &self.following[user_id as usize];
        let others = list.iter().filter(|&&a| a != user_id);
        // Od svakog autora jedan član: (najnovija objava, sve pre nje).
        // Poredi se prvo vreme, pa je na vrhu najnovija od svih.
        let mut heap: BinaryHeap<_> = others
            .chain([&user_id])
            .filter_map(|&a| self.posts[a as usize].split_last())
            .collect();
        let mut feed = Vec::with_capacity(FEED);
        while feed.len() < FEED {
            let Some(mut top) = heap.peek_mut() else {
                // Niko od praćenih nema više nijednu objavu.
                break;
            };
            let (&(_, id), older) = *top;
            feed.push(id);
            // Na njeno mesto dolazi prethodna objava istog autora.
            match older.split_last() {
                Some(next) => *top = next,
                None => {
                    PeekMut::pop(top);
                }
            }
        }
        feed
    }

    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {
        self.following[follower_id as usize].insert(followee_id);
    }

    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {
        // Ako ga ne prati, remove ne menja ništa i vraća false.
        self.following[follower_id as usize].remove(&followee_id);
    }
}
