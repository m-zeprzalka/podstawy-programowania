#include <iostream>
using namespace std;

int main()
{
    double zloto = 500;
    int tury = 0;

    // Pętla warunkowa: nie wiemy z góry, ile razy się wykona
    while (zloto < 1000)
    {
        zloto *= 1.02;   // co turę skarbiec rośnie o 2%
        tury++;
    }

    cout << "Na miecz za 1000 złota trzeba czekać tur: "
         << tury << endl;
    return 0;
}
