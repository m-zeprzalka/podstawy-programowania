#include <iostream>
#include <string>
using namespace std;

// Definicja funkcji: typ zwracany, nazwa, parametry w nawiasie, ciało w klamrach
void pokazMenu()
{
    cout << "1. Nowa gra" << endl;
    cout << "2. Wczytaj grę" << endl;
    cout << "0. Wyjście" << endl;
}

// Funkcja z parametrem: imie dostaje wartość przy wywołaniu
void powitaj(string imie)
{
    cout << "Witaj, " << imie << "!" << endl;
}

int main()
{
    powitaj("Aria");   // wywołanie z argumentem "Aria"
    pokazMenu();       // wywołanie bez argumentów
    powitaj("Borin");
    pokazMenu();       // tę samą funkcję wołamy drugi raz
    return 0;
}
