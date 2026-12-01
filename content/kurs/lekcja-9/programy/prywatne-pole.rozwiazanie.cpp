#include <iostream>
#include <string>
using namespace std;

class Bohater
{
public:
    Bohater(int startoweZycie)
    {
        setZycie(startoweZycie);
    }

    int getZycie()
    {
        return zycie;
    }

    // Setter pilnuje zasad: życie nie spada poniżej 0
    void setZycie(int noweZycie)
    {
        if (noweZycie < 0)
        {
            zycie = 0;
        }
        else
        {
            zycie = noweZycie;
        }
    }

    void otrzymajObrazenia(int ile)
    {
        setZycie(zycie - ile);
    }

private:
    int zycie;   // prywatne: z zewnątrz tylko przez metody
};

int main()
{
    Bohater aria(30);
    aria.setZycie(50);   // pole prywatne zmieniamy przez setter
    cout << "Życie: " << aria.getZycie() << endl;
    return 0;
}
