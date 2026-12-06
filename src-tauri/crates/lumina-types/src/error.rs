use serde::Serialize;
use std::error::Error;

#[derive(Debug, Serialize, PartialEq, Eq)]
pub struct LauncherError(pub String);

pub type LauncherResult<T> = Result<T, LauncherError>;

impl<T> From<T> for LauncherError
where
  T: Error,
{
  fn from(err: T) -> Self {
    LauncherError(err.to_string())
  }
}
