#include <iostream>
#include <string>
using namespace std;

class Mikstura
{
public:
    string nazwa;
    int moc;

    void opis()
    {
        cout << "Mikstura " << nazwa << " (+" << moc << " HP)" << endl;
    }
};

int main()
{
    Mikstura mala;
    mala.nazwa = "lecznicza";
    mala.moc = 20;

    Mikstura duza;
    duza.nazwa = "smocza";
    duza.moc = 75;

    mala.opis();
    duza.opis();
    return 0;
}
