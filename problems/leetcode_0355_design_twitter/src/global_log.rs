//! Sve objave su u jednom dnevniku. Pregled ide od kraja i uzima samo
//! objave praćenih, dok ih ne skupi deset. Pregled je do O(n), gde je n
//! broj svih objava u mreži.

use std::collections::HashSet;

const FEED: usize = 10;
// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.
const PLACES: usize = 501;

pub struct Twitter {
    // (autor, broj objave), redom nastanka. Mesto u nizu je i vreme.
    log: Vec<(i32, i32)>,
    // Koga ko prati.
    following: Vec<HashSet<i32>>,
}

impl Twitter {
    pub fn new() -> Self {
        Twitter {
            log: Vec::new(),
            following: vec![HashSet::new(); PLACES],
        }
    }

    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {
        self.log.push((user_id, tweet_id));
    }

    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {
        let list = &self.following[user_id as usize];
        let wanted = |a: &i32| *a == user_id || list.contains(a);
        // Od najnovije unazad. take prekida prolaz posle desete pogođene.
        self.log
            .iter()
            .rev()
            .filter(|(author, _)| wanted(author))
            .take(FEED)
            .map(|&(_, id)| id)
            .collect()
    }

    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {
        self.following[follower_id as usize].insert(followee_id);
    }

    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {
        // Ako ga ne prati, remove ne menja ništa i vraća false.
        self.following[follower_id as usize].remove(&followee_id);
    }
}
