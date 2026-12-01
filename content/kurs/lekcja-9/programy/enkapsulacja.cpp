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
    aria.otrzymajObrazenia(12);
    cout << "Życie: " << aria.getZycie() << endl;
    aria.otrzymajObrazenia(50);
    cout << "Życie: " << aria.getZycie() << endl;   // 0, a nie -32
    aria.setZycie(-5);
    cout << "Życie: " << aria.getZycie() << endl;
    return 0;
}
