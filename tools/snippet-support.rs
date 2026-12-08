// Support code of the checked crate that every snippet module can reach
// as `crate::support`.

use std::fmt::Display;

/// The error type of the function a `stmts` example is wrapped in. It
/// takes any error that prints, so an example's `?` compiles whatever
/// error its call returns, as it would in the gadget code around it.
///
/// It must not implement `Display` itself: with it, the conversion below
/// would overlap the standard library's `From<T> for T`.
pub struct Error(#[allow(dead_code)] String);

impl<E: Display> From<E> for Error {
    fn from(error: E) -> Self {
        Error(error.to_string())
    }
}
