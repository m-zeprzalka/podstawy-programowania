#include <iostream>
#include <string>
using namespace std;

class Skrzynia
{
public:
    int zloto;

    void dodaj(int ile)
    {
        zloto += ile;
    }
};

int main()
{
    Skrzynia a;
    a.zloto = 10;
    Skrzynia b;
    b.zloto = 5;
    a.dodaj(7);
    b.dodaj(a.zloto);
    cout << a.zloto << " " << b.zloto << endl;
    return 0;
}
