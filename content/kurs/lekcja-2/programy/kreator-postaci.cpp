#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;     // string: napis, np. imię
    int sila;
    int zrecznosc;

    cout << "Jak nazywa się twoja postać? ";
    cin >> imie;
    cout << "Podaj siłę i zręczność (dwie liczby): ";
    // Jedno cin może wczytać kilka wartości po kolei
    cin >> sila >> zrecznosc;

    cout << endl;
    cout << imie << " wyrusza na przygodę!" << endl;
    cout << "Atak: " << sila * 2 + zrecznosc << endl;
    return 0;
}
