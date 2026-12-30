//! Skupi sve objave svih praćenih, uredi ih po vremenu i uzmi deset.
//! Pregled je O(n log n), gde je n broj svih tih objava.

use std::collections::HashSet;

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
        // Svoje objave idu uvek, pratio korisnik sebe ili ne.
        let mut all = self.posts[user_id as usize].clone();
        for &author in &self.following[user_id as usize] {
            if author != user_id {
                all.extend_from_slice(&self.posts[author as usize]);
            }
        }
        // Najnovije prvo. Vremena su različita, pa jednakih nema.
        all.sort_unstable_by(|a, b| b.cmp(a));
        all.iter().take(FEED).map(|&(_, id)| id).collect()
    }

    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {
        self.following[follower_id as usize].insert(followee_id);
    }

    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {
        // Ako ga ne prati, remove ne menja ništa i vraća false.
        self.following[follower_id as usize].remove(&followee_id);
    }
}
