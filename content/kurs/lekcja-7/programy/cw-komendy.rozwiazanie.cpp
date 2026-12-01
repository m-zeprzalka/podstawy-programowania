#include <iostream>
#include <string>
using namespace std;

int main()
{
    string komenda;
    cout << "Komenda: ";
    cin >> komenda;

    while (komenda != "koniec")
    {
        if (komenda == "idz")
        {
            cout << "Idziesz dalej." << endl;
        }
        else if (komenda == "atak")
        {
            cout << "Atakujesz!" << endl;
        }
        else
        {
            cout << "Nieznana komenda: " << komenda << endl;
        }
        cout << "Komenda: ";
        cin >> komenda;
    }
    cout << "Do zobaczenia!" << endl;
    return 0;
}
