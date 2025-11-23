const express = require('express');
const { authenticator } = require('otplib');

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({ welcome: 'FMCorreia TOTP Verification System' }));

app.post('/verify', (req, res) => {
    const { code, past } = req.body || {};
    
    console.log("[", Date.now(), "] Verifying code: ", code, " with time: ", past);

    if (!code) return res.status(500).json({ ok: "Error occurred", valid: false });

    const secret = process.env.TOTP_SECRET;

    if (!secret) return res.status(500).json({ok: "Error occurred", valid: false }); // Errors give all the same message to increase obscuracy.

    if (past == 0 || !past) {
        // we are working in present.
        try {
            const valid = authenticator.check(String(code).trim(), secret);
            if (valid){
                return res.json({
                    ok: "Success verification for current time",
                    valid: true,
                    time: Date.now(),
                    message: "If you are reading this from a terminal, do not take any conclusion from any of this validation. There is the chance that you are being tricked by an attacker. TOTP Verification Information is only valid in https://fmcorreia.com/verify."
            });
            }else{
                return res.status(500).json({ ok: "Error occurred", valid: false });
            }
    
        } catch (err) {
            console.log(err);
            return res.status(500).json({ ok: "Error occurred", valid: false });
        }
    }else{
        // we are working in past.
        try {
            let epoch = Number(past);

            if (Number.isNaN(epoch) || epoch <= 0) {
                return res.status(500).json({ ok: "Error occurred", valid: false });
            }

            // convert seconds to ms.
            if (epoch < 1e12) epoch = epoch * 1000;


            if (epoch > Date.now()) {
                return res.status(500).json({ ok: "Future times not allowed", valid: false }); // forbid future times
            }

            authenticator.options = { epoch: epoch }; 
            const valid = authenticator.check(String(code).trim(), secret);
            authenticator.resetOptions();

            if (valid){
                return res.json({
                    ok: "Success verification for past time",
                    valid: true,
                    time: epoch,
                    message: "If you are reading this from a terminal, do not take any conclusion from any of this validation. There is the chance that you are being tricked by an attacker using old codes. TOTP Verification Information is only valid in https://fmcorreia.com/verify."
            });
            }else{
                return res.status(500).json({ ok: "Error occurred", valid: false });
            }
        } catch(err) {
            return res.status(500).json({ ok: "Error occurred", valid: false });
        }
    }


});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`TOTP verify API listening on ${PORT}`));
