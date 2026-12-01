#include <iostream>
#include <string>
using namespace std;

class Pedzel
{
public:
    Pedzel(string nowyKolor, int nowaGrubosc)
    {
        kolor = nowyKolor;
        grubosc = nowaGrubosc;
    }

    void maluj()
    {
        cout << "Maluję kolorem " << kolor << ", grubość " << grubosc << endl;
    }

    void setGrubosc(int nowaGrubosc)
    {
        if (nowaGrubosc >= 1 && nowaGrubosc <= 50)
        {
            grubosc = nowaGrubosc;
        }
    }

private:
    string kolor;
    int grubosc;
};

int main()
{
    Pedzel pedzel("czerwonym", 5);
    pedzel.maluj();
    pedzel.setGrubosc(80);
    pedzel.maluj();
    pedzel.setGrubosc(12);
    pedzel.maluj();
    return 0;
}
