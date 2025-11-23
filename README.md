# FMC TOTP verification API 

Simple Express API that verifies TOTP codes using `otplib`.

Endpoints:
- `GET /`
- `POST /verify` - `{ "code": "123456" }` returns `{ ok: MESSAGE, valid: true|false, time: TIME_WHEN_VALID_CODE }`

MESSAGE is a string. The error message is intentionally non-specific, to make it slightly more difficult to execute social-engineering attacks by non-skilled attackers.

TIME_WHEN_VALID_CODE is an integer representing time in miliseconds (in the same format as given by Date.now()).

If valid is true, it can be trusted that the code is/was valid at the moment given by time. 

Considering only one person has access to that code, this API can be used to verify if a certain person is who it claims to be. The frontend implementation for the FMCorreia network is visible at https://fmcorreia.com/verify and includes several **visual warnings** to avoid potential security issues, namely the re-use of a past valid code.

Due to the possibility of brute-force attacks, verification to future times is not allowed. If this was allowed, it would be possible to discover the code for a certain time using brute-force, making social engineering attacks easier.
