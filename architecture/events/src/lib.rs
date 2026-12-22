//! Events between modules: posle naplate rade lager, pošta i prihod. Direktni
//! pozivi, sabirnica u memoriji, i dnevnik koji svako čita svojim tempom.

pub mod bus;
pub mod direct;
pub mod log;

#[cfg(test)]
mod tests {
    use super::{bus, direct, log};

    const TOTALS: [u32; 3] = [1200, 800, 500];

    /// Pošta zakaže kod druge porudžbine.
    #[test]
    fn direct_loses_receipt_and_income() {
        let mut shop = direct::Shop::default();
        shop.mail.fails_at = Some(2);
        for (i, total) in TOTALS.into_iter().enumerate() {
            let result = shop.pay(direct::Paid { id: i + 1, total });
            assert_eq!(result.is_err(), i == 1);
        }
        assert_eq!((shop.paid, shop.shipped), (3, 3));
        assert_eq!(shop.mail.receipts, [1, 3]);
        assert_eq!(shop.income, 1700);
    }

    #[test]
    fn bus_loses_only_the_receipt() {
        let (mut paid, mut shipped, mut income) = (0, 0, 0);
        let mut mail = bus::Mail {
            fails_at: Some(2),
            receipts: vec![],
        };
        let mut hub = bus::Bus::default();
        hub.subscribe(|_| {
            shipped += 1;
            Ok(())
        });
        hub.subscribe(|event| mail.send(event.id));
        hub.subscribe(|event| {
            income += event.total;
            Ok(())
        });
        for (i, total) in TOTALS.into_iter().enumerate() {
            bus::pay(bus::Paid { id: i + 1, total }, &mut paid, &mut hub);
        }
        assert_eq!(hub.errors, 1);
        drop(hub);
        assert_eq!((paid, shipped, income), (3, 3, 2500));
        assert_eq!(mail.receipts, [1, 3]);
    }

    /// Dnevnik nadoknadi propušteno, i to istim redom, bez duplikata.
    #[test]
    fn log_delivers_everything() {
        for fails_at in [None, Some(1), Some(2), Some(3)] {
            let mut journal = log::Log::default();
            for (i, total) in TOTALS.into_iter().enumerate() {
                log::pay(log::Paid { id: i + 1, total }, &mut journal);
            }
            let mut mail = log::Mail {
                fails_at,
                receipts: vec![],
            };
            let (mut income, mut by_mail, mut by_income) =
                (0, log::Reader::default(), log::Reader::default());
            by_mail.catch_up(&journal, |event| mail.send(event.id));
            let expected = fails_at.map_or(3, |id| id - 1);
            assert_eq!(by_mail.next, expected);
            by_income.catch_up(&journal, |event| {
                income += event.total;
                Ok(())
            });
            assert_eq!(income, 2500);
            by_mail.catch_up(&journal, |event| mail.send(event.id));
            assert_eq!(mail.receipts, [1, 2, 3]);
        }
    }
}
