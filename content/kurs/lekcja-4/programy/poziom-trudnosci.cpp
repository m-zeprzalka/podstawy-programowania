#include <iostream>
using namespace std;

int main()
{
    int poziom;
    cout << "Poziom trudności (1-3): ";
    cin >> poziom;

    // Dopóki poziom jest spoza zakresu 1-3,
    // wypisuj „Niepoprawny wybór.” i pytaj jeszcze raz.
    // i pytaj jeszcze raz.

    cout << "Wybrany poziom: " << poziom << endl;
    return 0;
}
