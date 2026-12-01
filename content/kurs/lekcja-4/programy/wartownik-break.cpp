#include <iostream>
using namespace std;

int main()
{
    int suma = 0;
    while (true)   // pętla nieskończona, zakończy ją break
    {
        int wartosc;
        cout << "Wartość przedmiotu (0 kończy): ";
        cin >> wartosc;
        if (wartosc == 0)
        {
            break;   // wartownik: przerwij pętlę
        }
        suma += wartosc;
    }
    cout << "Łup razem: " << suma << endl;
    return 0;
}
