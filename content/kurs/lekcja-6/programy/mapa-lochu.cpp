#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const int WIERSZE = 5;
    const int KOLUMNY = 7;
    char mapa[WIERSZE][KOLUMNY] = {
        {'#', '#', '#', '#', '#', '#', '#'},
        {'#', '@', '.', '$', '.', '.', '#'},
        {'#', '.', '#', '#', '.', '$', '#'},
        {'#', '$', '.', '.', '.', 'E', '#'},
        {'#', '#', '#', '#', '#', '#', '#'}
    };
    int bohaterW = 1;   // wiersz bohatera
    int bohaterK = 1;   // kolumna bohatera
    const int WYJSCIE_W = 3;
    const int WYJSCIE_K = 5;

    // Wczytuj komendy (w, a, s, d), aż gracz wpisze q
    // albo bohater dojdzie do wyjścia E.
    //  - ściana '#': „Ściana!” i bohater stoi w miejscu,
    //  - skarb '$': „Skarb!” i licznik skarbów + 1.
    // Na końcu wypisz mapę, „Skarby: N” i albo „Wyjście znalezione!”,
    // albo „Odległość do wyjścia: D”.

    return 0;
}
