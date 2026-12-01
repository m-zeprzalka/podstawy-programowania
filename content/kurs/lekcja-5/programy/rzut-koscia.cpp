#include <iostream>
#include <cstdlib>   // rand, srand
#include <ctime>     // time
using namespace std;

int main()
{
    // ziarno: przy każdym uruchomieniu inne liczby
    srand(time(NULL));

    int k6 = 1 + rand() % 6;     // od 1 do 6
    int k20 = 1 + rand() % 20;   // od 1 do 20
    // od 5 do 10: 6 możliwych wartości
    int obrazenia = 5 + rand() % 6;

    cout << "Kość k6: " << k6 << endl;
    cout << "Kość k20: " << k20 << endl;
    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}
