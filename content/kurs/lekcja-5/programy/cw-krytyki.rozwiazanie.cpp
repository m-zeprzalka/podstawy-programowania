#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 10;
    int ciosy[ROZMIAR] = {12, 18, 7, 22, 15, 16, 3, 30, 9, 16};

    int krytyczne = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        if (ciosy[i] > 15)
        {
            krytyczne++;
        }
    }
    cout << "Ciosy krytyczne: " << krytyczne << endl;
    return 0;
}
