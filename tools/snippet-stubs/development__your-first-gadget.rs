// The gadget the tutorial builds. Its methods are checked one block at a
// time as the methods of `ThisGadget`, so the type, the message and the
// constant the blocks share are defined here.

pub use serde::{Deserialize, Serialize};

pub struct QuotesGadget;

pub type ThisGadget = QuotesGadget;

#[derive(Clone, Serialize, Deserialize)]
pub enum Command {
    Copy(String),
}

pub const QUOTES: &[(&str, &str)] = &[];
