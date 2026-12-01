#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 6;
    int plecak[ROZMIAR] = {12, 5, 30, 8, 30, 1};
    int szukana;
    cout << "Jakiej wartości szukasz? ";
    cin >> szukana;

    int znaleziony = -1;   // -1 znaczy: jeszcze nie znaleziono
    for (int i = 0; i < ROZMIAR; i++)
    {
        if (plecak[i] == szukana)
        {
            znaleziony = i;
            break;   // pierwsze trafienie wystarczy
        }
    }

    if (znaleziony != -1)
    {
        cout << "Znaleziono w szufladzie " << znaleziony << endl;
    }
    else
    {
        cout << "Nie ma takiego przedmiotu." << endl;
    }
    return 0;
}
