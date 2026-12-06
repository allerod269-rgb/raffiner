# raffiner

En knap over beskedfeltet i Claude Code, der raffinerer den prompt, du har skrevet eller dikteret.

Knappen "Raffiner" står over beskedfeltet, undtagen mens Claude arbejder. Den strammer prompten op: fyld og talesprog ryger ud, målet kommer først, og diktatfejl rettes. Prompten bliver omtrent lige så lang som før. Knappen kender samtalen og hukommelsen og må tilføje kort, aktuel kontekst om målet, men aldrig nye krav, funktioner eller gamle, opgivne forsøg. "Fortryd" sætter din egen tekst tilbage.

Den kører som en fork af sessionen (samme samtale og systemprompt), så den rammer prompt-cachen. I en helt ny session uden samtale bruger den Sonnet uden kontekst.

## Installér

Repoet er privat: du skal have læseadgang på GitHub, og din maskine skal have en git-adgang til github.com (en SSH-nøgle, eller `gh auth login` efterfulgt af `gh auth setup-git`).

Ved prompten i en terminal-session:

```
/plugin install raffiner --marketplace allerod269-rgb/raffiner
```

Fra en shell:

```bash
claude plugin install raffiner --marketplace allerod269-rgb/raffiner
```

I desktop-appen, hvor `/plugin` ikke kører: klik + ved beskedfeltet, så Plugins, Add marketplace med `allerod269-rgb/raffiner`, og så Add plugin.

Svar `y` til "Add marketplace?" og vælg user scope med Enter.
