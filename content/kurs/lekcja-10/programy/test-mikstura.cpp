#include <iostream>
using namespace std;

// Napisz klasę Mikstura:
//  - pole prywatne moc (int),
//  - konstruktor Mikstura(int startowaMoc),
//  - getMoc(): zwraca moc,
//  - setMoc(int nowaMoc): ujemną moc zamienia na 0.

int main()
{
    int start;
    int zmiana;
    cin >> start >> zmiana;

    Mikstura mikstura(start);
    cout << "Moc: " << mikstura.getMoc() << endl;
    mikstura.setMoc(zmiana);
    cout << "Moc: " << mikstura.getMoc() << endl;
    return 0;
}
