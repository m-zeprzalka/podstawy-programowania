#include <iostream>
using namespace std;

int main()
{
    int zycie = 100;
    int obrazenia = 30;

    // Goblin zadaje cios: życie maleje o liczbę obrażeń
    zycie = zycie - obrazenia;
    cout << "Zostało życia: " << zycie << endl;
    return 0;
}
