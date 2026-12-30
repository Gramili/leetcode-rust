//! Svako ima gotov pregled od deset objava, a nova objava se odmah upiše
//! svima koji prate autora. Pregled je O(1), a objava i otkazivanje
//! praćenja O(k), gde je k broj pratilaca, odnosno praćenih.

use std::collections::HashSet;

const FEED: usize = 10;
// Korisnici su od 1 do 500, pa je broj korisnika odmah mesto u nizu.
const PLACES: usize = 501;

pub struct Twitter {
    // Redni broj sledeće objave; veći znači novija.
    clock: u32,
    // Objave svakog korisnika kao (vreme, broj objave), redom nastanka.
    posts: Vec<Vec<(u32, i32)>>,
    // Koga ko prati, i obrnuto: ko sve prati njega.
    following: Vec<HashSet<i32>>,
    followers: Vec<HashSet<i32>>,
    // Gotovi pregledi, najviše FEED objava, najnovija je na kraju.
    feeds: Vec<Vec<(u32, i32)>>,
}

impl Twitter {
    pub fn new() -> Self {
        Twitter {
            clock: 0,
            posts: vec![Vec::new(); PLACES],
            following: vec![HashSet::new(); PLACES],
            followers: vec![HashSet::new(); PLACES],
            feeds: vec![Vec::new(); PLACES],
        }
    }

    pub fn post_tweet(&mut self, user_id: i32, tweet_id: i32) {
        self.clock += 1;
        let post = (self.clock, tweet_id);
        self.posts[user_id as usize].push(post);
        // Upis kod autora i kod svakog pratioca.
        let list = &self.followers[user_id as usize];
        for &reader in list.iter().chain([&user_id]) {
            let feed = &mut self.feeds[reader as usize];
            if feed.len() == FEED {
                feed.remove(0);
            }
            feed.push(post);
        }
    }

    pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {
        let feed = &self.feeds[user_id as usize];
        feed.iter().rev().map(|&(_, id)| id).collect()
    }

    /// Dodaje u pregled poslednjih FEED objava jednog autora.
    fn add_author(&mut self, reader: i32, author: i32) {
        let posts = &self.posts[author as usize];
        let feed = &mut self.feeds[reader as usize];
        // Starije od poslednjih FEED ne mogu da uđu u pregled.
        feed.extend(&posts[posts.len().saturating_sub(FEED)..]);
        feed.sort_unstable();
        // Višak je na početku, jer su tu najstarije.
        feed.drain(..feed.len().saturating_sub(FEED));
    }

    pub fn follow(&mut self, follower_id: i32, followee_id: i32) {
        let list = &mut self.following[follower_id as usize];
        // Praćenje sebe ili nekoga ko se već prati bi udvojilo objave.
        if follower_id == followee_id || !list.insert(followee_id) {
            return;
        }
        self.followers[followee_id as usize].insert(follower_id);
        self.add_author(follower_id, followee_id);
    }

    pub fn unfollow(&mut self, follower_id: i32, followee_id: i32) {
        let list = &mut self.following[follower_id as usize];
        if !list.remove(&followee_id) {
            return;
        }
        let authors: Vec<i32> = list.iter().copied().collect();
        self.followers[followee_id as usize].remove(&follower_id);
        // Izbaciti njegove nije dovoljno: treba vratiti starije objave
        // ostalih, koje su ranije istisnute. Zato sve ispočetka.
        self.feeds[follower_id as usize].clear();
        self.add_author(follower_id, follower_id);
        for author in authors {
            self.add_author(follower_id, author);
        }
    }
}
