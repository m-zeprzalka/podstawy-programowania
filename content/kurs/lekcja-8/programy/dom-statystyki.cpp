#include <iostream>
using namespace std;

// Napisz trzy funkcje dla tablicy liczb całkowitych:
//  int minimum(int t[], int rozmiar)
//  int maksimum(int t[], int rozmiar)
//  double srednia(int t[], int rozmiar)

int main()
{
    const int ROZMIAR = 6;
    int punkty[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> punkty[i];
    }
    cout << "Minimum: " << minimum(punkty, ROZMIAR) << endl;
    cout << "Maksimum: " << maksimum(punkty, ROZMIAR) << endl;
    cout << "Średnia: " << srednia(punkty, ROZMIAR) << endl;
    return 0;
}
