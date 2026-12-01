#include <iostream>
using namespace std;

int main()
{
    int miedziaki;
    cout << "Ile masz miedziaków? ";
    cin >> miedziaki;

    int zlote = miedziaki / 100;       // pełne setki
    int reszta = miedziaki % 100;      // to, co nie złożyło się w złotą monetę
    int srebrne = reszta / 10;         // pełne dziesiątki z reszty
    int miedziane = reszta % 10;       // ostatnia reszta

    cout << "Złote: " << zlote << endl;
    cout << "Srebrne: " << srebrne << endl;
    cout << "Miedziane: " << miedziane << endl;
    return 0;
}
