#include <iostream>
#include <string>
using namespace std;

class Licznik
{
public:
    int wartosc;

    Licznik()
    {
        wartosc = 0;
    }

    Licznik(int start)
    {
        wartosc = start;
    }

    void dalej()
    {
        wartosc += 2;
    }
};

int main()
{
    Licznik a;
    Licznik b(5);
    a.dalej();
    b.dalej();
    b.dalej();
    cout << a.wartosc << " " << b.wartosc << endl;
    return 0;
}
