# Project rules

- Keep mail-handler regression tests in `tests/` and exercise the installed mail SDK with mocked HTTP; this checks outgoing reply headers without sending real mail or exposing test files as API endpoints.