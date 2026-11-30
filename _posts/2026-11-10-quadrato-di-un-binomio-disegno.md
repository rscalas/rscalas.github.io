---
title: "Il quadrato di un binomio, spiegato con un disegno"
description: "Perché (a + b)² non è a² + b²? Basta un quadrato diviso in quattro parti per vederlo, senza nemmeno scrivere un'equazione."
categoria: "Matematica"
---

L'errore più comune nei compiti di algebra è scrivere

(a + b)² = a² + b²
{: .formula}

e dimenticarsi un pezzo. Invece di ripetere la formula a memoria, proviamo a *vederla*.

## Un quadrato di lato a + b

Disegna un quadrato e dividi ogni lato in due segmenti, uno lungo *a* e uno lungo *b*. Tracciando le linee dei punti di divisione, il quadrato grande si spezza in quattro figure:

1. un quadrato di lato *a*, che ha area **a²**;
2. un quadrato di lato *b*, che ha area **b²**;
3. due rettangoli uguali di lati *a* e *b*, ciascuno di area **ab**.

L'area del quadrato grande è la somma delle quattro parti:

(a + b)² = a² + 2ab + b²
{: .formula}

Il termine **2ab** sono proprio quei due rettangoli che, nella formula sbagliata, spariscono.

## Una verifica con i numeri

Con *a* = 3 e *b* = 2: il quadrato grande ha lato 5 e area 25. Le parti valgono 9 + 4 + 6 + 6 = 25. I conti tornano; la formula sbagliata darebbe 13.

## La stessa idea, in codice

Nell'illustrazione in cima al mio sito c'è proprio questa funzione, scritta in Ruby:

```ruby
def quadrato(a, b)
  a**2 + 2*a*b + b**2
end

quadrato(3, 2) # => 25
```

È lo stesso metodo che uso per i siti: prima capire la struttura, poi scrivere il minimo indispensabile. Se ti piace questo modo di studiare, su [Pimath](https://www.pimath.xyz) trovi teoria ed esercizi svolti passo passo.
