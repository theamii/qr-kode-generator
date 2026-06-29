# QR-kode generator

En enkel nettleser-app for å lage QR-koder som peker til nettsteder.

**Live-app:** [https://theamii.github.io/qr-kode-generator/](https://theamii.github.io/qr-kode-generator/)

## Kom i gang

1. Åpne appen i nettleseren via lenken over, eller åpne `index.html` lokalt.
2. Skriv inn nettadresse og eventuelt et navn.
3. Klikk **Legg til** for å generere QR-koden.
4. Bruk **Last ned PNG** for å lagre QR-koden.

Alle nettsteder lagres lokalt i nettleseren (localStorage), så du trenger ikke endre kode for å legge til nye sider.

## Tips

- Du kan skrive `eksempel.no` – appen legger automatisk til `https://`.
- For en enklere opplevelse kan du starte en lokal server:

```bash
python3 -m http.server 8080
```

Åpne deretter [http://localhost:8080](http://localhost:8080) i nettleseren.
